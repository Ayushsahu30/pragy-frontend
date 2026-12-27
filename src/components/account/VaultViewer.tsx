"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import FreeOffer, { OfferButton } from "@/components/account/FreeOffer";
import { ArrowRightIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui";
import { type Offer, vaultApi, type VaultItemInfo } from "@/lib/account";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/auth";
import { refreshSession, useSession } from "@/lib/session";

const ZOOMS = [0.75, 1, 1.25, 1.5, 2];
const control =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-[#5a4c40] bg-transparent px-2 font-sans text-sm font-semibold text-white hover:bg-[#5a4c40] disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach";

/**
 * Opens one free file or members' vault file on the website only: PDFs page by page and
 * pictures as images, both with the member's email written into them by the
 * backend; videos in a player without a download button, with the email
 * moving over the picture. Right-click, dragging and the save, print and copy
 * shortcuts are blocked. A phone camera or screen recording cannot be
 * stopped; the email shows who shared it. Free files also show what to get next.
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
      track("vault_open", { file_kind: i.kind, file_title: i.title, free: i.isFree });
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

  const back = info?.isFree ? "/dashboard#free" : "/dashboard#vault";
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
            href={back}
            aria-label="Back to My account"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-white no-underline hover:bg-[#5a4c40] focus-visible:outline-2 focus-visible:outline-peach"
          >
            <ArrowRightIcon className="rotate-180" />
          </Link>
          <div className="min-w-0">
            <h1 className="m-0 truncate font-serif text-[22px] font-medium leading-tight">{info?.title ?? "Opening…"}</h1>
            {info?.description && <p className="m-0 truncate text-xs text-[#e9e1d8]">{info.description}</p>}
          </div>
        </div>
      </header>

      <main id="main" className="flex flex-1 flex-col items-center gap-4 overflow-x-auto px-3 py-6 sm:px-6">
        {error ? (
          <div role="alert" className="mt-10 flex max-w-[480px] flex-col items-center gap-4 text-center">
            <p className="m-0 font-serif text-[30px] font-medium leading-tight">This file could not open.</p>
            <p className="m-0 text-ink-soft">{error.message}</p>
            <Link href="/dashboard" className={buttonClass("outline")}>
              Back to My account
            </Link>
          </div>
        ) : !info ? (
          <p className="mt-10 text-ink-soft">Opening…</p>
        ) : info.kind === "pdf" ? (
          <PdfPages id={info.id} pageCount={info.pageCount ?? 1} offer={info.offer} onError={fail} />
        ) : info.kind === "image" ? (
          <>
            <Picture id={info.id} onError={fail} />
            {info.offer && <FreeOffer offer={info.offer} kind="image" />}
          </>
        ) : (
          <>
            <ProtectedVideo
              src={vaultApi.videoSrc(info.id)}
              email={email}
              title={info.title}
              isFree={info.isFree}
              offer={info.offer}
            />
            {info.offer && <FreeOffer offer={info.offer} kind="video" />}
          </>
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
function PdfPages({
  id,
  pageCount,
  offer,
  onError,
}: {
  id: string;
  pageCount: number;
  offer: Offer | null;
  onError: (e: unknown) => void;
}) {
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
      <nav aria-label="Pages" className="sticky bottom-3 flex flex-wrap items-center justify-center gap-1 rounded-full bg-ink px-2 py-2 text-white shadow-lg sm:gap-2 sm:px-3">
        <button type="button" className={control} onClick={() => goTo(page - 1)} disabled={page <= 1}>
          Previous
        </button>
        <span role="status" className="min-w-[78px] text-center text-sm tabular-nums sm:min-w-24">
          Page {page} of {pageCount}
        </span>
        <button type="button" className={control} onClick={() => goTo(page + 1)} disabled={page >= pageCount}>
          Next
        </button>
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-[#5a4c40] sm:block" />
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
      {offer && <FreeOffer offer={offer} kind="pdf" finished={page === pageCount} />}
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
/** Playback speeds offered in the speed menu. */
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function ProtectedVideo({
  src,
  email,
  title,
  isFree,
  offer,
}: {
  src: string;
  email: string;
  title: string;
  isFree: boolean;
  /** Shown over the picture when a free video ends. */
  offer: Offer | null;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [spot, setSpot] = useState({ x: 6, y: 8 });
  /** "screen": real full screen. "fill": fills the window (iPhone has no full screen for pages). */
  const [full, setFull] = useState<"no" | "screen" | "fill">("no");
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [speedMenu, setSpeedMenu] = useState(false);
  const speedRef = useRef<HTMLDivElement>(null);
  const reported = useRef(new Set<number>());

  // How much of the video is watched (25, 50, 75, 100%), once each.
  function onProgress(video: HTMLVideoElement) {
    setTime(video.currentTime);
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
    // Moved by its own size too (see the style), so it never runs off the edge.
    const timer = setInterval(() => setSpot({ x: 3 + Math.random() * 94, y: 4 + Math.random() * 76 }), 4000);
    return () => clearInterval(timer);
  }, []);

  // The video may know its length before this page is ready to listen; read it once.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const video = videoRef.current;
      if (video?.duration) setDuration(video.duration);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Keep the button in step when full screen is left with Esc or the back gesture.
  useEffect(() => {
    function onChange() {
      setFull(document.fullscreenElement === frameRef.current ? "screen" : (f) => (f === "screen" ? "no" : f));
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Close the speed menu on a click outside it.
  useEffect(() => {
    if (!speedMenu) return;
    function onDown(e: PointerEvent) {
      if (!speedRef.current?.contains(e.target as Node)) setSpeedMenu(false);
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [speedMenu]);

  function chooseSpeed(rate: number) {
    const video = videoRef.current;
    if (video) video.playbackRate = rate;
    setSpeedMenu(false);
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  }

  // Full screen always shows the frame (video + email + brand), never the bare video.
  function toggleFull() {
    if (full === "screen") return void document.exitFullscreen();
    if (full === "fill") return setFull("no");
    const frame = frameRef.current;
    if (frame && document.fullscreenEnabled && frame.requestFullscreen) {
      frame.requestFullscreen().catch(() => setFull("fill"));
    } else {
      setFull("fill");
    }
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "f") {
      toggleFull();
    } else if (e.key === "Escape" && full === "fill") {
      setFull("no");
    }
  }

  const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const controlButton =
    "inline-flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-peach";

  return (
    <div className="flex w-full max-w-[1000px] flex-col gap-3">
      <div
        ref={frameRef}
        tabIndex={0}
        onKeyDown={onKey}
        aria-label={`${title}: video player`}
        className={`group overflow-hidden bg-black focus-visible:outline-2 focus-visible:outline-rust ${
          full === "fill" ? "fixed inset-0 z-50" : "relative rounded-lg"
        } ${full !== "no" ? "flex items-center" : ""}`}
      >
        <video
          ref={videoRef}
          src={src}
          playsInline
          preload="metadata"
          disablePictureInPicture
          disableRemotePlayback
          aria-label={title}
          className={`block w-full cursor-pointer ${full !== "no" ? "h-full max-h-full" : "max-h-[75dvh]"}`}
          onClick={togglePlay}
          onDoubleClick={toggleFull}
          onContextMenu={(e) => e.preventDefault()}
          onPlay={() => {
            setPlaying(true);
            setEnded(false);
          }}
          onEnded={() => setEnded(true)}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => onProgress(e.currentTarget)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          onRateChange={(e) => setSpeed(e.currentTarget.playbackRate)}
        />
        {email && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute select-none whitespace-nowrap font-sans text-[clamp(11px,1.6vw,16px)] font-semibold text-white/55 transition-all duration-[1500ms] [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]"
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, transform: `translate(-${spot.x}%, -${spot.y}%)` }}
            >
              {email} · acenshun.com
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-16 right-3 select-none font-sans text-[11px] font-semibold text-white/45 [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]"
            >
              © Acenshun · acenshun.com · {email}
            </span>
          </>
        )}

        {/* Our own controls: no download, picture-in-picture or bare-video full screen. */}
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/80 to-transparent px-2 pb-2 pt-8 sm:gap-2.5 sm:px-3">
          <button type="button" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className={controlButton}>
            {playing ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
              </svg>
            )}
          </button>
          <span className="flex-none font-sans text-[13px] font-semibold tabular-nums text-white">
            {clock(time)} / {clock(duration)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step="any"
            value={Math.min(time, duration || 0)}
            onChange={(e) => {
              const video = videoRef.current;
              if (video) video.currentTime = Number(e.target.value);
            }}
            aria-label="Seek"
            className="mx-1 h-1.5 min-w-0 flex-1 cursor-pointer accent-peach"
          />
          <div ref={speedRef} className="relative flex-none">
            <button
              type="button"
              onClick={() => setSpeedMenu((o) => !o)}
              aria-label={`Playback speed: ${speed === 1 ? "normal" : `${speed}×`}`}
              aria-haspopup="menu"
              aria-expanded={speedMenu}
              className="inline-flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent px-2 font-sans text-[13px] font-semibold tabular-nums text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-peach"
            >
              {speed}×
            </button>
            {speedMenu && (
              <div
                role="menu"
                aria-label="Playback speed"
                className="absolute bottom-full right-0 z-10 mb-2 flex min-w-[132px] flex-col overflow-hidden rounded-2xl bg-black/90 py-1.5 shadow-lg"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.stopPropagation();
                    setSpeedMenu(false);
                  }
                }}
              >
                <span className="px-4 pb-1 pt-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
                  Speed
                </span>
                {SPEEDS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    role="menuitemradio"
                    aria-checked={rate === speed}
                    onClick={() => chooseSpeed(rate)}
                    className={`flex cursor-pointer items-center justify-between gap-4 border-0 px-4 py-2 text-left font-sans text-sm tabular-nums hover:bg-white/15 focus-visible:bg-white/15 focus-visible:outline-none ${
                      rate === speed ? "bg-white/10 font-semibold text-peach" : "bg-transparent text-white"
                    }`}
                  >
                    {rate === 1 ? "Normal" : `${rate}×`}
                    {rate === speed && <span aria-hidden="true">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              const video = videoRef.current;
              if (video) video.muted = !video.muted;
            }}
            aria-label={muted ? "Unmute" : "Mute"}
            className={controlButton}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
              {muted ? (
                <path d="m16 9 5 6m0-6-5 6" />
              ) : (
                <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
              )}
            </svg>
          </button>
          <button type="button" onClick={toggleFull} aria-label={full === "no" ? "Full screen" : "Exit full screen"} className={controlButton}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {full === "no" ? (
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              ) : (
                <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
              )}
            </svg>
          </button>
        </div>

        {ended && offer && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-1.5 bg-ink-deep p-3 text-center text-white sm:gap-4">
            <p className="m-0 font-serif text-[clamp(28px,5vw,56px)] font-medium leading-[1.05]">Want more like this?</p>
            <p className="m-0 hidden text-lg sm:block">
              {offer === "community" ? "40+ video lessons are waiting in the community." : "The Acenshun Guidebook takes you further, step by step."}
            </p>
            <OfferButton offer={offer} className={offer === "guidebook" ? "border border-mist" : ""} />
            <button
              type="button"
              onClick={() => void videoRef.current?.play()}
              className="min-h-11 cursor-pointer border-0 bg-transparent px-4 font-sans text-[15px] font-semibold text-white underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-peach"
            >
              Watch again
            </button>
          </div>
        )}
      </div>
      <p className="m-0 text-center text-xs text-ink-soft">
        {isFree ? "Free for you." : "For members only."} Your email is shown on the video; please don&apos;t share or record it.
      </p>
    </div>
  );
}
