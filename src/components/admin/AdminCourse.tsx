"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { people, Progress } from "@/components/admin/AdminFiles";
import AdminShell, { adminErrorMessage, adminUi } from "@/components/admin/AdminShell";
import { type AdminCourse as Course, type AdminLesson, type AdminModule, courseAdminApi } from "@/lib/admin-course";
import { filesApi, formatBytes, uploadFile } from "@/lib/admin-files";

const small = `${adminUi.smallButton()} bg-white`;
const arrow =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-sand bg-white font-sans text-ink hover:bg-cream disabled:cursor-default disabled:opacity-35";
const label = "flex flex-col gap-1.5";

/** Turns an upload error into a message (plain errors come from the upload itself). */
const errorText = (e: unknown) => (e instanceof Error && !("code" in e) ? e.message : adminErrorMessage(e));

/**
 * Admin → PDF course: the course title, modules (with the description buyers
 * see when they open one) and the PDF lessons in them. Shown modules and
 * lessons are live for buyers straight away.
 */
export default function AdminCourse() {
  const [course, setCourse] = useState<Course | null>(null);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState<string | null>(null);

  const handleError = useCallback((e: unknown) => setError(errorText(e)), []);
  const refresh = useCallback(() => setReload((n) => n + 1), []);

  useEffect(() => {
    courseAdminApi.get().then(setCourse, handleError);
  }, [reload, handleError]);

  /** Runs an admin action, shows what happened, and reloads the course. */
  const act = useCallback(
    async (action: () => Promise<unknown>, done?: string) => {
      setError("");
      setNotice("");
      try {
        await action();
        if (done) setNotice(done);
        refresh();
        return true;
      } catch (e) {
        handleError(e);
        return false;
      }
    },
    [refresh, handleError],
  );

  async function saveTitle(e: FormEvent) {
    e.preventDefault();
    if (title === null) return;
    if (await act(() => courseAdminApi.setTitle(title.trim()), "Course title saved.")) setTitle(null);
  }

  /** "Your PDF course has been updated", to everyone with active access, after asking. */
  async function emailBuyers() {
    setError("");
    setNotice("");
    try {
      const { count } = await filesApi.courseRecipients();
      if (count === 0) {
        setNotice("Nobody has active PDF course access right now, so there is nobody to email.");
        return;
      }
      if (!window.confirm(`Email the ${people(count)} with active PDF course access that the course has been updated?`)) return;
      const sent = await filesApi.notifyCourse();
      setNotice(`Emailing ${people(sent.emailed)} now.`);
    } catch (e) {
      handleError(e);
    }
  }

  const lessonCount = course?.modules.reduce((s, m) => s + m.lessons.length, 0) ?? 0;

  return (
    <AdminShell
      title="PDF course"
      intro="Modules and PDF lessons of the course. Shown modules and lessons are live for buyers straight away; hide one to prepare it first."
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p className="m-0 text-sm text-ink-soft">
            {course ? `${course.modules.length} ${course.modules.length === 1 ? "module" : "modules"} · ${lessonCount} ${lessonCount === 1 ? "lesson" : "lessons"}` : "Loading…"}
          </p>
          <button type="button" onClick={emailBuyers} className={small}>
            Email course buyers…
          </button>
        </div>
        {course && !course.directUploads && (
          <p className={adminUi.error}>Uploads are off: the backend is not connected to Cloudflare R2.</p>
        )}
        {error && (
          <p role="alert" className={adminUi.error}>
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className={adminUi.success}>
            {notice}
          </p>
        )}

        {course && (
          <form onSubmit={saveTitle} className={`${adminUi.card} flex flex-wrap items-end gap-3`}>
            <div className={`${label} min-w-0 flex-[1_1_320px]`}>
              <label htmlFor="course-title" className={adminUi.label}>
                Course title <span className="font-normal text-ink-soft">(shown at the top of the reader)</span>
              </label>
              <input
                id="course-title"
                value={title ?? course.title}
                maxLength={80}
                onChange={(e) => setTitle(e.target.value)}
                className={adminUi.input}
              />
            </div>
            <button type="submit" disabled={title === null || title.trim().length < 2} className={adminUi.smallButton("dark")}>
              Save
            </button>
          </form>
        )}

        {course?.modules.map((m, i) => (
          <ModuleCard
            key={m.id}
            module={m}
            number={i + 1}
            first={i === 0}
            last={i === course.modules.length - 1}
            canUpload={course.directUploads}
            act={act}
          />
        ))}
        {course && course.modules.length === 0 && (
          <p className="m-0 rounded-3xl border border-dashed border-field bg-white px-6 py-8 text-center text-ink-soft">
            No modules yet. Add the first one below, then add its PDF lessons.
          </p>
        )}

        {course && <AddModule act={act} />}
      </div>
    </AdminShell>
  );
}

type Act = (action: () => Promise<unknown>, done?: string) => Promise<boolean>;

/** One module: its header (order, edit, hide, delete) and its lessons. */
function ModuleCard({
  module: m,
  number,
  first,
  last,
  canUpload,
  act,
}: {
  module: AdminModule;
  number: number;
  first: boolean;
  last: boolean;
  canUpload: boolean;
  act: Act;
}) {
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(m.title);
  const [description, setDescription] = useState(m.description);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (await act(() => courseAdminApi.updateModule(m.id, { title: title.trim(), description: description.trim() }), "Module saved."))
      setEditing(false);
  }

  function remove() {
    if (!window.confirm(`Delete the module “${m.title}”?`)) return;
    void act(() => courseAdminApi.deleteModule(m.id), `Module “${m.title}” deleted.`);
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-white">
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-cream px-5 py-4">
        <div className="flex gap-1">
          <button type="button" className={arrow} disabled={first} aria-label={`Move ${m.title} up`} onClick={() => act(() => courseAdminApi.moveModule(m.id, "up"))}>
            ↑
          </button>
          <button type="button" className={arrow} disabled={last} aria-label={`Move ${m.title} down`} onClick={() => act(() => courseAdminApi.moveModule(m.id, "down"))}>
            ↓
          </button>
        </div>
        <div className="min-w-0 flex-[1_1_260px]">
          <p className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-rust">Module {number}</p>
          <h2 className="m-0 mt-0.5 text-[19px] font-semibold">{m.title}</h2>
          {m.description && <p className="m-0 mt-1 line-clamp-2 text-[13px] text-ink-soft">{m.description}</p>}
        </div>
        <span className={`${adminUi.badge} ${m.visible ? "bg-peach" : "bg-sand"}`}>{m.visible ? "Shown" : "Hidden"}</span>
        <button type="button" className={small} onClick={() => setEditing((x) => !x)}>
          {editing ? "Cancel" : "Edit"}
        </button>
        <button
          type="button"
          className={small}
          onClick={() => act(() => courseAdminApi.updateModule(m.id, { visible: !m.visible }), m.visible ? `“${m.title}” is hidden from buyers.` : `“${m.title}” is shown to buyers.`)}
        >
          {m.visible ? "Hide" : "Show"}
        </button>
        <button type="button" className={small} onClick={remove}>
          Delete…
        </button>
        <button type="button" className={small} onClick={() => setOpen((x) => !x)} aria-expanded={open}>
          {open ? "Close" : `Open (${m.lessons.length})`}
        </button>
      </header>

      {editing && (
        <form onSubmit={save} className="flex flex-col gap-3 border-b border-line px-5 py-4">
          <div className={label}>
            <label htmlFor={`m-title-${m.id}`} className={adminUi.label}>
              Module title
            </label>
            <input id={`m-title-${m.id}`} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className={adminUi.input} />
          </div>
          <div className={label}>
            <label htmlFor={`m-desc-${m.id}`} className={adminUi.label}>
              Description <span className="font-normal text-ink-soft">(shown when a buyer opens the module)</span>
            </label>
            <textarea
              id={`m-desc-${m.id}`}
              rows={5}
              value={description}
              maxLength={4000}
              onChange={(e) => setDescription(e.target.value)}
              className={`${adminUi.input} h-auto py-3`}
            />
          </div>
          <div>
            <button type="submit" disabled={title.trim().length < 2} className={adminUi.smallButton("dark")}>
              Save module
            </button>
          </div>
        </form>
      )}

      {open && (
        <>
          {m.lessons.length > 0 && (
            <div className="overflow-x-auto">
              <table className={`${adminUi.table} min-w-[760px]`}>
                <thead>
                  <tr className="border-b border-line text-[13px] text-ink-soft">
                    <th scope="col" className={adminUi.th}>Order</th>
                    <th scope="col" className={adminUi.th}>Lesson</th>
                    <th scope="col" className={`${adminUi.th} text-right`}>Pages</th>
                    <th scope="col" className={adminUi.th}>Status</th>
                    <th scope="col" className={adminUi.th}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {m.lessons.map((l, i) => (
                    <LessonRow key={l.id} lesson={l} first={i === 0} last={i === m.lessons.length - 1} canUpload={canUpload} act={act} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <AddLesson module={m} canUpload={canUpload} act={act} />
        </>
      )}
    </article>
  );
}

/** One lesson: order, edit, replace the PDF, hide, delete. */
function LessonRow({
  lesson: l,
  first,
  last,
  canUpload,
  act,
}: {
  lesson: AdminLesson;
  first: boolean;
  last: boolean;
  canUpload: boolean;
  act: Act;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(l.title);
  const [description, setDescription] = useState(l.description ?? "");
  const [progress, setProgress] = useState<number | null>(null);

  async function replace(file: File | undefined) {
    if (!file) return;
    if (!window.confirm(`Replace the PDF of “${l.title}” with ${file.name}? Readers keep their place where possible.`)) return;
    await act(async () => {
      const key = await uploadFile("course-pdf", file, setProgress);
      setProgress(null);
      await courseAdminApi.replaceLessonFile(l.id, key);
    }, `New PDF for “${l.title}” is live.`);
    setProgress(null);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (await act(() => courseAdminApi.updateLesson(l.id, { title: title.trim(), description: description.trim() }), "Lesson saved."))
      setEditing(false);
  }

  function remove() {
    if (!window.confirm(`Delete the lesson “${l.title}”? Its PDF and everyone's progress in it are removed. This can't be undone.`)) return;
    void act(() => courseAdminApi.deleteLesson(l.id), `Lesson “${l.title}” deleted.`);
  }

  return (
    <>
      <tr className="border-b border-line align-top last:border-0">
        <td className={`${adminUi.td} whitespace-nowrap`}>
          <span className="flex gap-1">
            <button type="button" className={arrow} disabled={first} aria-label={`Move ${l.title} up`} onClick={() => act(() => courseAdminApi.moveLesson(l.id, "up"))}>
              ↑
            </button>
            <button type="button" className={arrow} disabled={last} aria-label={`Move ${l.title} down`} onClick={() => act(() => courseAdminApi.moveLesson(l.id, "down"))}>
              ↓
            </button>
          </span>
        </td>
        <td className={`${adminUi.td} min-w-[220px]`}>
          <span className="block font-semibold">{l.title}</span>
          <span className="block text-xs text-ink-soft">
            {l.fileName} · {formatBytes(l.sizeBytes)}
          </span>
          {l.description && <span className="block text-ink-soft">{l.description}</span>}
          {progress !== null && (
            <span className="mt-2 block">
              <Progress share={progress} />
            </span>
          )}
        </td>
        <td className={`${adminUi.td} text-right tabular-nums`}>{l.pageCount}</td>
        <td className={adminUi.td}>
          <span className={`${adminUi.badge} ${l.visible ? "bg-peach" : "bg-sand"}`}>{l.visible ? "Shown" : "Hidden"}</span>
        </td>
        <td className={`${adminUi.td} text-right`}>
          <div className="flex flex-wrap justify-end gap-2">
            <label className={`${small} ${canUpload ? "cursor-pointer" : "pointer-events-none opacity-40"}`}>
              Replace PDF
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                disabled={!canUpload}
                onChange={(e) => {
                  void replace(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <button type="button" className={small} onClick={() => setEditing((x) => !x)}>
              {editing ? "Cancel" : "Edit"}
            </button>
            <button
              type="button"
              className={small}
              onClick={() => act(() => courseAdminApi.updateLesson(l.id, { visible: !l.visible }), l.visible ? `“${l.title}” is hidden from buyers.` : `“${l.title}” is shown to buyers.`)}
            >
              {l.visible ? "Hide" : "Show"}
            </button>
            <button type="button" className={small} onClick={remove}>
              Delete…
            </button>
          </div>
        </td>
      </tr>
      {editing && (
        <tr className="border-b border-line">
          <td colSpan={5} className={adminUi.td}>
            <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
              <div className={label}>
                <label htmlFor={`l-title-${l.id}`} className={adminUi.label}>
                  Lesson title
                </label>
                <input id={`l-title-${l.id}`} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className={adminUi.input} />
              </div>
              <div className={label}>
                <label htmlFor={`l-desc-${l.id}`} className={adminUi.label}>
                  Short description <span className="font-normal text-ink-soft">(optional)</span>
                </label>
                <input id={`l-desc-${l.id}`} value={description} maxLength={400} onChange={(e) => setDescription(e.target.value)} className={adminUi.input} />
              </div>
              <div>
                <button type="submit" disabled={title.trim().length < 2} className={adminUi.smallButton("dark")}>
                  Save lesson
                </button>
              </div>
            </form>
          </td>
        </tr>
      )}
    </>
  );
}

/** "Add a lesson to …": title, PDF, optional description. */
function AddLesson({ module: m, canUpload, act }: { module: AdminModule; canUpload: boolean; act: Act }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const fileId = `l-file-${m.id}`;

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    const ok = await act(async () => {
      const key = await uploadFile("course-pdf", file, setProgress);
      setProgress(null);
      await courseAdminApi.addLesson({ moduleId: m.id, key, title: title.trim(), description: description.trim() || undefined });
    }, `“${title.trim()}” added to ${m.title}.`);
    if (ok) {
      setTitle("");
      setDescription("");
      setFile(null);
      const input = document.getElementById(fileId) as HTMLInputElement | null;
      if (input) input.value = "";
    }
    setProgress(null);
    setBusy(false);
  }

  return (
    <form onSubmit={add} className="m-4 flex flex-col gap-3.5 rounded-[18px] border border-dashed border-field p-4 sm:m-5">
      <h3 className="m-0 text-base font-semibold">Add a lesson to {m.title}</h3>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className={label}>
          <label htmlFor={`l-new-title-${m.id}`} className={adminUi.label}>
            Lesson title
          </label>
          <input id={`l-new-title-${m.id}`} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className={adminUi.input} />
        </div>
        <div className={label}>
          <label htmlFor={fileId} className={adminUi.label}>
            PDF file <span className="font-normal text-ink-soft">(up to 5 GB)</span>
          </label>
          <input
            id={fileId}
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className={`${adminUi.input} h-auto py-2.5`}
          />
        </div>
        <div className={`${label} sm:col-span-2`}>
          <label htmlFor={`l-new-desc-${m.id}`} className={adminUi.label}>
            Short description <span className="font-normal text-ink-soft">(optional, shown on the module page)</span>
          </label>
          <input id={`l-new-desc-${m.id}`} value={description} maxLength={400} onChange={(e) => setDescription(e.target.value)} className={adminUi.input} />
        </div>
      </div>
      {progress !== null && <Progress share={progress} />}
      <div className="flex flex-wrap items-center gap-3.5">
        <button type="submit" disabled={busy || !file || title.trim().length < 2 || !canUpload} className={adminUi.smallButton("dark")}>
          {busy ? (progress === null ? "Checking the PDF…" : "Uploading…") : "Upload lesson"}
        </button>
        <span className="text-[13px] text-ink-soft">The PDF is checked, then added at the end of this module.</span>
      </div>
    </form>
  );
}

/** "Add a module": title, description, optionally hidden. */
function AddModule({ act }: { act: Act }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hidden, setHidden] = useState(false);

  async function add(e: FormEvent) {
    e.preventDefault();
    const ok = await act(
      () => courseAdminApi.addModule({ title: title.trim(), description: description.trim(), visible: !hidden }),
      `Module “${title.trim()}” added${hidden ? " (hidden)" : ""}. Now add its lessons.`,
    );
    if (ok) {
      setTitle("");
      setDescription("");
      setHidden(false);
    }
  }

  return (
    <form onSubmit={add} className={`${adminUi.card} flex flex-col gap-3.5`}>
      <h2 className="m-0 font-serif text-[26px] font-medium">Add a module</h2>
      <div className={label}>
        <label htmlFor="new-module-title" className={adminUi.label}>
          Module title
        </label>
        <input id="new-module-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className={adminUi.input} />
      </div>
      <div className={label}>
        <label htmlFor="new-module-desc" className={adminUi.label}>
          Description <span className="font-normal text-ink-soft">(shown when a buyer opens the module)</span>
        </label>
        <textarea
          id="new-module-desc"
          rows={4}
          value={description}
          maxLength={4000}
          onChange={(e) => setDescription(e.target.value)}
          className={`${adminUi.input} h-auto py-3`}
        />
      </div>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="h-4.5 w-4.5 accent-ink" />
        Hidden for now (add lessons first, show it when ready)
      </label>
      <div>
        <button type="submit" disabled={title.trim().length < 2} className={adminUi.smallButton("dark")}>
          Add module
        </button>
      </div>
    </form>
  );
}
