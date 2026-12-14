"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui";
import { vaultApi, type VaultItemInfo } from "@/lib/account";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/auth";
import { refreshSession, useSession } from "@/lib/session";

const ZOOMS = [0.75, 1, 1.25, 1.5, 2];
const control =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-[#5a4c40] bg-transparent px-3 font-sans text-sm font-semibold text-white hover:bg-[#5a4c40] disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach";

/**
 * Opens one members' vault file on the website only: PDFs page by page and
 * pictures as images, both with the member's email written into them by the
 * backend; videos in a player without a download button, with the email
 * moving over the picture. Right-click, dragging and the save, print and copy
 * shortcuts are blocked. A phone camera or screen recording cannot be
 * stopped; the email shows who shared it.
 */
export default function VaultViewer() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const session = useSession();
  const [info, setInfo] = useState<VaultItemInfo | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    if (session.status === "signed-out") router.replace(`/login?next=${encodeURIComponent(`/vault/${id}`)}`);
  }, [session.status, router, id]);

  const fail = useCallback((e: unknown) => {
    const apiError = e instanceof ApiError ? e : new ApiError("UNKNOWN", "Something went wrong. Please reload the page.", 0);
    if (["NOT_SIGNED_IN", "SIGNED_IN_ELSEWHERE"].includes(apiError.code)) void refreshSession();
    setError(apiError);
  }, []);

  useEffect(() => {
    if (session.status !== "signed-in") return;
    vaultApi.info(id).then((i) => {
      setInfo(i);
      track("vault_open", { file_kind: i.kind, file_title: i.title });
    }, fail);
  }, [session.status, id, fail]);

  // Save, print, copy, select-all and view-source shortcuts do nothing here.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && ["p", "s", "c", "a", "u"].includes(e.key.toLowerCase())) e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const email = session.status === "signed-in" ? session.user.email : "";

  return (
    <div
      className="flex min-h-dvh select-none flex-col bg-cream print:hidden"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-ink px-4 py-3 text-white sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard#vault"
            aria-label="Back to My account"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-white no-underline hover:bg-[#5a4c40] focus-visible:outline-2 focus-visible:outline-peach"
          >
            <ArrowRightIcon className="rotate-180" />
          </Link>
          <div className="min-w-0">
            <h1 className="m-0 truncate font-serif text-[22px] font-medium leading-tight">{info?.title ?? "Members' vault"}</h1>
            {info?.description && <p className="m-0 truncate text-xs text-[#e9e1d8]">{info.description}</p>}
          </div>
        </div>
      </header>

      <main id="main" className="flex flex-1 flex-col items-center gap-4 overflow-x-auto px-3 py-6 sm:px-6">
        {error ? (
          <div role="alert" className="mt-10 flex max-w-[480px] flex-col items-center gap-4 text-center">
            <p className="m-0 font-serif text-[30px] font-medium leading-tight">This file could not open.</p>
            <p className="m-0 text-ink-soft">{error.message}</p>
            <Link href="/dashboard#vault" className={buttonClass("outline")}>
              Back to My account
            </Link>
          </div>
        ) : !info ? (
          <p className="mt-10 text-ink-soft">Opening…</p>
        ) : info.kind === "pdf" ? (
          <PdfPages id={info.id} pageCount={info.pageCount ?? 1} onError={fail} />
        ) : info.kind === "image" ? (
          <Picture id={info.id} onError={fail} />
        ) : (
          <ProtectedVideo src={vaultApi.videoSrc(info.id)} email={email} title={info.title} />
        )}
      </main>
    </div>
  );
}

/** Draws a watermarked picture on a canvas (no image file to save). */
function useCanvasPicture(load: (() => Promise<Blob>) | null, onError: (e: unknown) => void) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!load) return;
    let current = true;
    load()
      .then((blob) => createImageBitmap(blob))
      .then((bitmap) => {
        const canvas = canvasRef.current;
        if (!current || !canvas) return;
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
        bitmap.close();
        setLoading(false);
      })
      .catch((e: unknown) => current && onError(e));
    return () => {
      current = false;
    };
  }, [load, onError]);
  return { canvasRef, loading, setLoading };
}

/** A PDF, one watermarked page at a time, with page turning and zoom. */
function PdfPages({ id, pageCount, onError }: { id: string; pageCount: number; onError: (e: unknown) => void }) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const load = useCallback(() => vaultApi.page(id, page), [id, page]);
  const { canvasRef, loading, setLoading } = useCanvasPicture(load, onError);

  const goTo = useCallback(
    (n: number) => {
      const next = Math.min(Math.max(n, 1), pageCount);
      if (next === page) return;
      setLoading(true);
      setPage(next);
      window.scrollTo({ top: 0 });
    },
    [page, pageCount, setLoading],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "PageDown") goTo(page + 1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(page - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, page]);

  const zoomIndex = ZOOMS.indexOf(zoom);
  return (
    <>
      <div className="relative w-full" style={{ maxWidth: `${Math.round(900 * zoom)}px` }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Page ${page} of ${pageCount}`}
          className="block h-auto w-full rounded-lg bg-white shadow-[0_8px_30px_rgba(72,60,50,0.12)]"
        />
        {loading && (
          <div className="absolute inset-0 flex min-h-40 items-center justify-center rounded-lg bg-white/70 text-ink-soft">
            Loading page…
          </div>
        )}
      </div>
      <nav aria-label="Pages" className="sticky bottom-3 flex flex-wrap items-center justify-center gap-2 rounded-full bg-ink px-3 py-2 text-white shadow-lg">
        <button type="button" className={control} onClick={() => goTo(page - 1)} disabled={page <= 1}>
          Previous
        </button>
        <span role="status" className="min-w-24 text-center text-sm tabular-nums">
          Page {page} of {pageCount}
        </span>
        <button type="button" className={control} onClick={() => goTo(page + 1)} disabled={page >= pageCount}>
          Next
        </button>
        <span aria-hidden="true" className="mx-1 h-6 w-px bg-[#5a4c40]" />
        <button type="button" className={control} onClick={() => setZoom(ZOOMS[zoomIndex - 1])} disabled={zoomIndex <= 0} aria-label="Zoom out">
          −
        </button>
        <button
          type="button"
          className={control}
          onClick={() => setZoom(ZOOMS[zoomIndex + 1])}
          disabled={zoomIndex >= ZOOMS.length - 1}
          aria-label="Zoom in"
        >
          +
        </button>
      </nav>
    </>
  );
}

/** A picture with the member's email written into it. */
function Picture({ id, onError }: { id: string; onError: (e: unknown) => void }) {
  const load = useCallback(() => vaultApi.image(id), [id]);
  const { canvasRef, loading } = useCanvasPicture(load, onError);
  return (
    <div className="relative w-full max-w-[1000px]">
      <canvas ref={canvasRef} role="img" aria-label="Picture" className="block h-auto w-full rounded-lg bg-white shadow-[0_8px_30px_rgba(72,60,50,0.12)]" />
      {loading && (
        <div className="absolute inset-0 flex min-h-40 items-center justify-center rounded-lg bg-white/70 text-ink-soft">Loading…</div>
      )}
    </div>
  );
}

/**
 * A video in the website's own frame: no download or picture-in-picture
 * button, and the member's email moving over the picture every few seconds
 * (also in full screen, which shows the whole frame, not the bare video).
 */
function ProtectedVideo({ src, email, title }: { src: string; email: string; title: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [spot, setSpot] = useState({ x: 6, y: 8 });
  const [full, setFull] = useState(false);
  const reported = useRef(new Set<number>());

  // How much of the video is watched (25, 50, 75, 100%), once each.
  function onProgress(video: HTMLVideoElement) {
    if (!video.duration) return;
    const done = (video.currentTime / video.duration) * 100;
    for (const mark of [25, 50, 75, 100]) {
      if (done >= mark - 0.5 && !reported.current.has(mark)) {
        reported.current.add(mark);
        track("video_progress", { video_title: title, percent: mark });
      }
    }
  }

  // Move the email to a new place every 4 seconds.
  useEffect(() => {
    const timer = setInterval(() => setSpot({ x: 4 + Math.random() * 56, y: 6 + Math.random() * 74 }), 4000);
    return () => clearInterval(timer);
  }, []);

  // If the browser makes the bare video full screen (e.g. double-click),
  // switch to the frame instead, so the email stays on top.
  useEffect(() => {
    function onChange() {
      const shown = document.fullscreenElement;
      setFull(shown === frameRef.current);
      if (shown && shown === videoRef.current) {
        void document.exitFullscreen().then(() => frameRef.current?.requestFullscreen());
      }
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen();
  }

  return (
    <div className="flex w-full max-w-[1000px] flex-col gap-3">
      <div ref={frameRef} className="relative overflow-hidden rounded-lg bg-black">
        <video
          ref={videoRef}
          src={src}
          controls
          playsInline
          preload="metadata"
          controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
          disablePictureInPicture
          disableRemotePlayback
          aria-label={title}
          className={`block w-full ${full ? "h-full" : "max-h-[75dvh]"}`}
          onContextMenu={(e) => e.preventDefault()}
          onTimeUpdate={(e) => onProgress(e.currentTarget)}
        />
        {email && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute select-none whitespace-nowrap font-sans text-[clamp(11px,1.6vw,16px)] font-semibold text-white/55 transition-all duration-[1500ms] [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]"
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            >
              {email} · acenshun.com
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-14 right-3 select-none font-sans text-[11px] font-semibold text-white/35 [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]"
            >
              © Acenshun · acenshun.com · {email}
            </span>
          </>
        )}
        <button
          type="button"
          onClick={toggleFull}
          className="absolute right-3 top-3 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border-0 bg-black/55 px-4 font-sans text-sm font-semibold text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-peach"
        >
          {full ? "Exit full screen" : "Full screen"}
        </button>
      </div>
      <p className="m-0 text-center text-xs text-ink-soft">
        For members only. Your email is shown on the video; please don&apos;t share or record it.
      </p>
    </div>
  );
}
