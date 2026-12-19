"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/auth";
import { courseApi, type CourseInfo, type CourseLesson, type CourseModule } from "@/lib/payments";
import { refreshSession, useSession } from "@/lib/session";

const ZOOMS = [0.75, 1, 1.25, 1.5, 2];
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const pill =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 font-sans text-sm font-semibold disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust";
const outline = `${pill} border-ink bg-white text-ink hover:bg-cream`;
const dark = `${pill} border-ink bg-ink text-white hover:bg-ink-deep`;

type View = { kind: "module"; moduleId: string } | { kind: "lesson"; lessonId: string };

function Tick({ done }: { done: boolean }) {
  return done ? (
    <svg width="20" height="20" viewBox="0 0 24 24" role="img" aria-label="Done" className="flex-none">
      <circle cx="12" cy="12" r="10" fill="#9c5538" />
      <path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2.2" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="#d8cec5" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * The protected PDF course: modules with PDF lessons. Each page arrives from
 * the backend as a picture with the buyer's email on it and is drawn on a
 * canvas, so there is no PDF or image file to save. A phone camera or
 * screenshot cannot be stopped; the watermark shows who shared it.
 */
export default function PdfReader() {
  const router = useRouter();
  const session = useSession();
  const [info, setInfo] = useState<CourseInfo | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [closed, setClosed] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cache = useRef(new Map<string, Promise<Blob>>());

  useEffect(() => {
    if (session.status === "signed-out") router.replace(`/login?next=${encodeURIComponent("/courses/pdf")}`);
  }, [session.status, router]);

  const fail = useCallback((e: unknown) => {
    const apiError = e instanceof ApiError ? e : new ApiError("UNKNOWN", "Something went wrong. Please reload the page.", 0);
    if (["NOT_SIGNED_IN", "SIGNED_IN_ELSEWHERE"].includes(apiError.code)) void refreshSession();
    setError(apiError);
  }, []);

  // The course, and where to continue.
  useEffect(() => {
    if (session.status !== "signed-in") return;
    courseApi.info().then((i) => {
      setInfo(i);
      const resume = i.modules.flatMap((m) => m.lessons).find((l) => l.id === i.resumeLessonId);
      if (resume) {
        setView({ kind: "lesson", lessonId: resume.id });
        setPage(resume.lastPage);
      } else if (i.modules[0]) {
        setView({ kind: "module", moduleId: i.modules[0].id });
      }
    }, fail);
  }, [session.status, fail]);

  const lessons = info?.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m }))) ?? [];
  const lessonIndex = view?.kind === "lesson" ? lessons.findIndex((l) => l.id === view.lessonId) : -1;
  const lesson = lessonIndex >= 0 ? lessons[lessonIndex] : null;
  const openedModule = view?.kind === "module" ? info?.modules.find((m) => m.id === view.moduleId) : null;

  /** Updates one lesson in the course data (after progress or "Mark as done"). */
  const patchLesson = useCallback((id: string, change: Partial<CourseLesson>) => {
    setInfo((i) => {
      if (!i) return i;
      const modules = i.modules.map((m) => ({ ...m, lessons: m.lessons.map((l) => (l.id === id ? { ...l, ...change } : l)) }));
      const done = modules.flatMap((m) => m.lessons).filter((l) => l.completed).length;
      return { ...i, modules, progress: { ...i.progress, done } };
    });
  }, []);

  /** A page's picture, kept for a moment so going back and forth is quick. */
  const fetchPage = useCallback((lessonId: string, n: number) => {
    const key = `${lessonId}:${n}`;
    let blob = cache.current.get(key);
    if (!blob) {
      blob = courseApi.page(lessonId, n);
      blob.catch(() => cache.current.delete(key));
      cache.current.set(key, blob);
      if (cache.current.size > 4) cache.current.delete(cache.current.keys().next().value!);
    }
    return blob;
  }, []);

  const lessonId = lesson?.id ?? null;
  const pageCount = lesson?.pageCount ?? 0;

  // Draw the current page, then get the next one ready; remember the page.
  useEffect(() => {
    if (!lessonId) return;
    let current = true;
    fetchPage(lessonId, page)
      .then((blob) => createImageBitmap(blob))
      .then((bitmap) => {
        const canvas = canvasRef.current;
        if (!current || !canvas) return;
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
        bitmap.close();
        setLoadingPage(false);
        if (page < pageCount) fetchPage(lessonId, page + 1).catch(() => undefined);
      })
      .catch((e: unknown) => current && fail(e));
    const timer = setTimeout(() => {
      courseApi.saveProgress(lessonId, page).then(
        (r) => patchLesson(lessonId, { lastPage: page, ...(r.completed ? { completed: true } : {}) }),
        () => undefined,
      );
    }, 1500);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [lessonId, page, pageCount, fetchPage, fail, patchLesson]);

  // Which lessons and pages are read, for the reading report in Google Analytics.
  const lessonTitle = lesson?.title;
  useEffect(() => {
    if (lessonTitle) track("course_page_view", { course: "pdf-course", lesson: lessonTitle, page });
  }, [lessonTitle, page]);

  const openLesson = useCallback((l: CourseLesson) => {
    setLoadingPage(true);
    setView({ kind: "lesson", lessonId: l.id });
    setPage(l.lastPage);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const openModule = (m: CourseModule) => {
    setView({ kind: "module", moduleId: m.id });
    setClosed((c) => c.filter((id) => id !== m.id));
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  function goTo(n: number) {
    if (!pageCount) return;
    const next = Math.min(Math.max(n, 1), pageCount);
    if (next === page) return;
    setLoadingPage(true);
    setPage(next);
    window.scrollTo({ top: 0 });
  }

  async function toggleDone() {
    if (!lesson) return;
    const done = !lesson.completed;
    patchLesson(lesson.id, { completed: done });
    try {
      await courseApi.setDone(lesson.id, done);
    } catch (e) {
      patchLesson(lesson.id, { completed: !done });
      fail(e);
    }
  }

  // Arrow keys turn pages (through a ref, so the listener is added once).
  const turnRef = useRef((delta: number) => goTo(page + delta));
  useEffect(() => {
    turnRef.current = (delta: number) => goTo(page + delta);
  });

  // Save and print shortcuts are blocked.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && ["p", "s", "c", "a", "u"].includes(key)) {
        e.preventDefault();
        return;
      }
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") turnRef.current(1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") turnRef.current(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const zoomIndex = ZOOMS.indexOf(zoom);
  const percent = info && info.progress.total ? Math.round((info.progress.done / info.progress.total) * 100) : 0;
  const empty = info && lessons.length === 0;

  const sidebar = info && (
    <>
      <div className="rounded-3xl border border-line bg-white p-5">
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.2em] text-rust">Reading course</p>
        <h1 className="m-0 mb-3.5 mt-1.5 font-serif text-[30px] font-semibold leading-[1.05]">{info.title}</h1>
        <div
          role="progressbar"
          aria-label="Course progress"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 overflow-hidden rounded-full bg-line"
        >
          <div className="h-full rounded-full bg-rust" style={{ width: `${percent}%` }} />
        </div>
        <p className="m-0 mt-2 text-[13px] text-ink-soft">
          {percent}% done · {info.progress.done} of {info.progress.total} lessons
          {info.endsAt ? ` · access until ${dateFormat.format(new Date(info.endsAt))}` : ""}
        </p>
      </div>

      <nav aria-label="Modules and lessons" className="flex flex-col rounded-3xl border border-line bg-white p-2.5">
        {info.modules.map((m, mi) => {
          const open = !closed.includes(m.id);
          const current = view?.kind === "module" && view.moduleId === m.id;
          return (
            <div key={m.id} className="flex flex-col">
              <div className={`flex items-center rounded-[14px] ${current ? "bg-peach" : ""} ${mi > 0 ? "mt-1" : ""}`}>
                <button
                  type="button"
                  onClick={() => openModule(m)}
                  aria-current={current ? "page" : undefined}
                  className="flex min-h-12 flex-1 cursor-pointer items-center border-0 bg-transparent px-3 text-left font-sans text-[15px] font-bold text-ink"
                >
                  {m.title}
                </button>
                <button
                  type="button"
                  onClick={() => setClosed((c) => (open ? [...c, m.id] : c.filter((id) => id !== m.id)))}
                  aria-label={open ? `Close ${m.title}` : `Open ${m.title}`}
                  aria-expanded={open}
                  className="inline-flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-ink hover:bg-cream"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d={open ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
                  </svg>
                </button>
              </div>
              {open &&
                m.lessons.map((l) => {
                  const here = lesson?.id === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => openLesson(l)}
                      aria-current={here ? "page" : undefined}
                      className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[14px] border-0 py-2 pl-6 pr-3 text-left font-sans text-[15px] text-ink ${
                        here ? "bg-peach font-semibold" : "bg-transparent hover:bg-cream"
                      }`}
                    >
                      <span>{l.title}</span>
                      <Tick done={l.completed} />
                    </button>
                  );
                })}
            </div>
          );
        })}
      </nav>
    </>
  );

  return (
    <div
      className="flex min-h-dvh select-none flex-col bg-cream text-ink print:hidden"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-4 py-3 sm:px-8">
        <Link href="/" className="rounded py-2 text-[15px] font-medium tracking-[0.32em] text-ink no-underline">
          ACENSHUN
        </Link>
        <Link href="/dashboard#courses" className={outline}>
          My account
        </Link>
      </header>

      {error ? (
        <main id="main" role="alert" className="mx-auto mt-14 flex max-w-[480px] flex-col items-center gap-4 px-6 text-center">
          <p className="m-0 font-serif text-[30px] font-medium leading-tight">
            {error.code === "NO_ACCESS" ? "This course is locked." : "The course could not open."}
          </p>
          <p className="m-0 text-ink-soft">{error.message}</p>
          {error.code === "NO_ACCESS" ? (
            <Link href="/pdf-course" className={buttonClass("dark")}>
              Get the course
            </Link>
          ) : (
            <Link href="/dashboard" className={buttonClass("outline")}>
              Back to My account
            </Link>
          )}
        </main>
      ) : !info ? (
        <main id="main" className="mt-14 text-center text-ink-soft">
          Opening the course…
        </main>
      ) : empty ? (
        <main id="main" className="mx-auto mt-14 flex max-w-[480px] flex-col items-center gap-3 px-6 text-center">
          <p className="m-0 font-serif text-[30px] font-medium leading-tight">{info.title}</p>
          <p className="m-0 text-ink-soft">The course is being prepared. The first lessons will appear here soon.</p>
        </main>
      ) : (
        <div className="mx-auto box-border flex w-full max-w-[1360px] flex-wrap gap-7 px-4 pb-12 pt-5 sm:px-8 sm:pt-7">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 text-left font-sans text-ink lg:hidden"
          >
            <span className="flex flex-col">
              <span className="text-xs text-ink-soft">
                {lesson ? `${lesson.module.title} · ${percent}% done` : `${percent}% done`}
              </span>
              <span className="font-semibold">{menuOpen ? "Close the list" : "All modules and lessons"}</span>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={menuOpen ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
            </svg>
          </button>

          <aside className={`${menuOpen ? "flex" : "hidden"} w-full flex-col gap-4 lg:flex lg:w-[320px] lg:flex-none`}>
            {sidebar}
          </aside>

          <main id="main" className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
            {lesson ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white px-6 py-5 sm:px-7">
                  <div className="min-w-0">
                    <p className="m-0 text-[13px] text-ink-soft">
                      {lesson.module.title} · Lesson {lesson.module.lessons.findIndex((l) => l.id === lesson.id) + 1} of{" "}
                      {lesson.module.lessons.length}
                    </p>
                    <h2 className="m-0 mt-1 font-serif text-[clamp(30px,3.4vw,40px)] font-semibold leading-[1.05]">{lesson.title}</h2>
                  </div>
                  <button type="button" onClick={toggleDone} aria-pressed={lesson.completed} className={lesson.completed ? dark : outline}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="m8 12.5 2.8 2.8L16.5 9.5" />
                    </svg>
                    {lesson.completed ? "Done" : "Mark as done"}
                  </button>
                </div>

                <div className="flex flex-col items-center gap-4 overflow-x-auto rounded-3xl bg-line p-3 sm:p-6">
                  <div className="relative w-full" style={{ maxWidth: `${Math.round(820 * zoom)}px` }}>
                    <canvas
                      ref={canvasRef}
                      aria-label={`Page ${page} of ${lesson.pageCount}`}
                      role="img"
                      className="block h-auto w-full rounded-md bg-white shadow-[0_8px_30px_rgba(72,60,50,0.14)]"
                    />
                    {loadingPage && (
                      <div className="absolute inset-0 flex min-h-[200px] items-center justify-center rounded-md bg-white/70 text-ink-soft">
                        Loading page…
                      </div>
                    )}
                  </div>
                  <nav aria-label="Pages" className="flex flex-wrap items-center justify-center gap-2.5">
                    <button type="button" className={outline} onClick={() => goTo(page - 1)} disabled={page <= 1}>
                      ← Previous page
                    </button>
                    <span role="status" className="min-w-28 text-center text-sm font-semibold tabular-nums">
                      Page {page} of {lesson.pageCount}
                    </span>
                    <button type="button" className={dark} onClick={() => goTo(page + 1)} disabled={page >= lesson.pageCount}>
                      Next page →
                    </button>
                    <span className="mx-1 hidden h-6 w-px bg-field sm:block" aria-hidden="true" />
                    <button
                      type="button"
                      className={outline}
                      onClick={() => setZoom(ZOOMS[zoomIndex - 1])}
                      disabled={zoomIndex <= 0}
                      aria-label="Zoom out"
                    >
                      −
                    </button>
                    <span className="w-11 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
                    <button
                      type="button"
                      className={outline}
                      onClick={() => setZoom(ZOOMS[zoomIndex + 1])}
                      disabled={zoomIndex >= ZOOMS.length - 1}
                      aria-label="Zoom in"
                    >
                      +
                    </button>
                  </nav>
                </div>

                <div className="flex flex-wrap justify-between gap-3">
                  {lessons[lessonIndex - 1] ? (
                    <button
                      type="button"
                      onClick={() => openLesson(lessons[lessonIndex - 1])}
                      className="flex min-w-[220px] cursor-pointer flex-col gap-0.5 rounded-[18px] border border-line bg-white px-5 py-3.5 text-left font-sans text-ink hover:bg-cream"
                    >
                      <span className="text-xs text-ink-soft">← Previous lesson</span>
                      <span className="font-semibold">{lessons[lessonIndex - 1].title}</span>
                    </button>
                  ) : (
                    <span />
                  )}
                  {lessons[lessonIndex + 1] && (
                    <button
                      type="button"
                      onClick={() => openLesson(lessons[lessonIndex + 1])}
                      className="flex min-w-[220px] cursor-pointer flex-col gap-0.5 rounded-[18px] border border-line bg-white px-5 py-3.5 text-right font-sans text-ink hover:bg-cream"
                    >
                      <span className="text-xs text-ink-soft">Next lesson →</span>
                      <span className="font-semibold">{lessons[lessonIndex + 1].title}</span>
                    </button>
                  )}
                </div>
              </>
            ) : openedModule ? (
              <ModuleView
                module={openedModule}
                number={info.modules.indexOf(openedModule) + 1}
                total={info.modules.length}
                onOpen={openLesson}
              />
            ) : null}
          </main>
        </div>
      )}
    </div>
  );
}

/** A module's page: its description and its lessons. */
function ModuleView({
  module,
  number,
  total,
  onOpen,
}: {
  module: CourseModule;
  number: number;
  total: number;
  onOpen: (l: CourseLesson) => void;
}) {
  const done = module.lessons.filter((l) => l.completed).length;
  const pages = module.lessons.reduce((s, l) => s + l.pageCount, 0);
  const next = module.lessons.find((l) => !l.completed) ?? module.lessons[0];
  const started = module.lessons.some((l) => l.completed || l.lastPage > 1);

  return (
    <>
      <section className="flex flex-col gap-4 rounded-3xl border border-line bg-white px-6 py-8 sm:px-10">
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.2em] text-rust">
          Module {number} of {total}
        </p>
        <h2 className="m-0 font-serif text-[clamp(38px,4.4vw,52px)] font-semibold leading-none">{module.title}</h2>
        {module.description && (
          <p className="m-0 max-w-[680px] whitespace-pre-line text-[17px] leading-relaxed text-ink-soft">{module.description}</p>
        )}
        <p className="m-0 text-sm font-semibold">
          {module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"} · {pages} pages · {done} of {module.lessons.length} done
        </p>
        {next && (
          <div>
            <button type="button" onClick={() => onOpen(next)} className={buttonClass("dark", "cursor-pointer border-0 font-sans")}>
              {started ? `Continue: ${next.title}` : "Start the first lesson"} →
            </button>
          </div>
        )}
      </section>

      {module.lessons.length > 0 && (
        <section aria-label="In this module" className="flex flex-col rounded-3xl border border-line bg-white px-5 py-4 sm:px-7">
          <h3 className="m-0 mb-2 text-[13px] font-semibold uppercase tracking-[0.16em] text-ink-soft">In this module</h3>
          {module.lessons.map((l, i) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onOpen(l)}
              className="flex cursor-pointer items-center gap-4 border-0 border-b border-line bg-transparent px-1 py-3.5 text-left font-sans text-ink last:border-b-0 hover:bg-cream"
            >
              <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-cream font-bold">{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{l.title}</span>
                <span className="text-[13px] text-ink-soft">
                  {l.description ? `${l.description} · ` : ""}
                  {l.pageCount} pages
                </span>
              </span>
              <span className="flex flex-none items-center gap-2 text-[13px] text-ink-soft">
                {l.completed ? "Done" : l.lastPage > 1 ? `Page ${l.lastPage}` : "Not started"}
                <Tick done={l.completed} />
              </span>
            </button>
          ))}
        </section>
      )}
    </>
  );
}
