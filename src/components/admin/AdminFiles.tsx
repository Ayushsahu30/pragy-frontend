"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import AdminShell, { adminErrorMessage, adminUi } from "@/components/admin/AdminShell";
import { ptPlans } from "@/content/pt-plans";
import { formatIstDateTime } from "@/lib/admin";
import {
  type BackupStatus,
  COVER_ACCEPT,
  filesApi,
  formatBytes,
  uploadFile,
  VAULT_ACCEPT,
  type VaultButton,
  type VaultItem,
  videoSeconds,
} from "@/lib/admin-files";

/**
 * Who can see a vault file. Each choice covers one or more products; the
 * coaching plans each cover their 3 and 6 month options.
 * (The discovery call is not offered: it is a call, not a course.)
 */
const buyerGroups: { label: string; match: (slug: string) => boolean }[] = [
  { label: "Guidebook", match: (s) => s === "pdf-course" },
  { label: "Live webinar", match: (s) => s === "webinar" },
  { label: "Video course and community", match: (s) => s === "video-course" },
  { label: "Private consultation with Pragy", match: (s) => s === "consultation" },
  ...ptPlans.map((p) => ({
    label: `Personal coaching: ${p.name}`,
    match: (s: string) => s.startsWith(`pt-2027-${p.id}-`),
  })),
  { label: "Old coaching plans (before 2027)", match: (s) => /^pt-(premium|elite|diamond)-/.test(s) },
];

/** "1 person", "34 people". */
export const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/** The buyer groups a vault file is shown to, in words. */
function groupNames(slugs: string[]): string {
  return buyerGroups
    .filter((g) => slugs.some(g.match))
    .map((g) => g.label)
    .join(", ");
}

const endButtons: { value: VaultButton | null; label: string }[] = [
  { value: "GUIDEBOOK", label: "Get the Guidebook" },
  { value: "COMMUNITY", label: "Join the Community" },
  { value: null, label: "No button" },
];

const choice =
  "flex min-h-11 cursor-pointer items-start gap-2.5 rounded-[14px] border border-field bg-white px-3.5 py-3 text-sm has-[:checked]:border-ink has-[:checked]:bg-peach";

/** Asked before a file is opened to every account. */
const confirmFree = (title: string) =>
  window.confirm(`Make “${title}” free? Everyone with an account will be able to open it, not only buyers.`);

/** Admin: free files, the members' vault and the database backups (the Guidebook has its own page). */
export default function AdminFiles() {
  return (
    <AdminShell
      title="Files & backups"
      intro="Free files, members' vault files and the nightly database backups. The Guidebook (reading course) has its own page: Guidebook."
    >
      <div className="flex flex-col gap-10">
        <Vault />
        <Backups />
      </div>
    </AdminShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <h2 className={adminUi.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

export function Progress({ share }: { share: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(share * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
        <div className="h-full rounded-full bg-ink transition-[width]" style={{ width: `${Math.round(share * 100)}%` }} />
      </div>
      <span className="w-12 text-right text-sm tabular-nums">{Math.round(share * 100)}%</span>
    </div>
  );
}

/** Free files (every account) and the members' vault (people with active access to chosen products). */
function Vault() {
  const [data, setData] = useState<Awaited<ReturnType<typeof filesApi.vault>> | null>(null);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [products, setProducts] = useState<string[]>([]);
  const [notify, setNotify] = useState(true);
  const [isFree, setIsFree] = useState(false);
  const [endButton, setEndButton] = useState<VaultButton | null>("GUIDEBOOK");
  const [cover, setCover] = useState<File | null>(null);
  /** The file being edited; null = the form adds a new one. */
  const [editing, setEditing] = useState<VaultItem | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const handleError = useCallback((e: unknown) => setError(adminErrorMessage(e)), []);

  useEffect(() => {
    filesApi.vault().then(setData, handleError);
  }, [reload, handleError]);

  /** The product slugs a buyer group covers (from the products the backend knows). */
  const groupSlugs = (match: (slug: string) => boolean) => (data?.products ?? []).map((p) => p.slug).filter(match);

  /** Empties the form (after saving or "Cancel"). */
  function clearForm() {
    setEditing(null);
    setFile(null);
    setCover(null);
    setTitle("");
    setDescription("");
    setProducts([]);
    setIsFree(false);
    setEndButton("GUIDEBOOK");
    for (const id of ["vault-file", "vault-cover"]) {
      const input = document.getElementById(id) as HTMLInputElement | null;
      if (input) input.value = "";
    }
  }

  function edit(item: VaultItem) {
    clearForm();
    setError("");
    setNotice("");
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description ?? "");
    setProducts(item.productSlugs);
    setIsFree(item.isFree);
    setEndButton(item.isFree ? item.endButton : "GUIDEBOOK");
    document.getElementById("vault-form")?.scrollIntoView({ block: "start" });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const name = title.trim();
    if (!editing && !file) return;
    if (isFree && !editing?.isFree && !confirmFree(name)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const key = file && !editing ? await uploadFile("vault", file, setProgress) : null;
      setProgress(null);
      const coverUpload = isFree && cover ? await uploadFile("vault", cover, () => undefined) : undefined;
      const details = { title: name, description: description.trim(), isFree, endButton: isFree ? endButton : null, coverUpload };
      if (editing) {
        await filesApi.updateVault(editing.id, { ...details, productSlugs: isFree ? undefined : products });
        setNotice(`“${name}” is saved.`);
      } else if (key && file) {
        const added = await filesApi.addVault({
          ...details,
          key,
          productSlugs: isFree ? [] : products,
          durationSeconds: await videoSeconds(file),
          notify: !isFree && notify,
        });
        setNotice(
          isFree
            ? `“${name}” is live. Everyone with an account can now open it from their dashboard.`
            : `“${name}” is in the vault.${notify ? (added.emailed > 0 ? ` Emailing ${people(added.emailed)} now.` : " Nobody can see it right now, so no emails were sent.") : ""}`,
        );
      }
      clearForm();
      setReload((n) => n + 1);
    } catch (err) {
      setError(err instanceof Error && !("code" in err) ? err.message : adminErrorMessage(err));
    }
    setProgress(null);
    setBusy(false);
  }

  /** "New for you", to everyone who can see the file, after asking. */
  async function emailBuyers(item: VaultItem) {
    setError("");
    setNotice("");
    try {
      const { count } = await filesApi.vaultRecipients(item.id);
      if (count === 0) {
        setNotice(`Nobody can see “${item.title}” right now, so there is nobody to email.`);
        return;
      }
      if (!window.confirm(`Email the ${people(count)} who can see “${item.title}” that it's new for them?`)) return;
      const sent = await filesApi.notifyVault(item.id);
      setNotice(`Emailing ${people(sent.emailed)} about “${item.title}” now.`);
    } catch (e) {
      handleError(e);
    }
  }

  async function toggle(item: VaultItem) {
    setNotice("");
    try {
      await filesApi.updateVault(item.id, { visible: !item.visible });
      setReload((n) => n + 1);
    } catch (e) {
      handleError(e);
    }
  }

  async function remove(item: VaultItem) {
    if (!window.confirm(`Delete “${item.title}”? The file is removed from storage and can't be brought back.`)) return;
    setNotice("");
    try {
      await filesApi.deleteVault(item.id);
      setNotice(`“${item.title}” was deleted.`);
      if (editing?.id === item.id) clearForm();
      setReload((n) => n + 1);
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Section title="Free files and members' vault">
      <p className="m-0 text-sm text-ink-soft">
        Free files show to everyone with an account, in &ldquo;Free for you&rdquo; on their dashboard. Vault files are
        bonuses for buyers: a file shows only to people whose access to one of its products is active right now. People open them on the website only: PDFs and pictures carry their email, videos play with their email
        over them. Nothing can be downloaded.
      </p>

      <div className="relative overflow-x-auto rounded-3xl border border-line bg-white">
        <table className={`${adminUi.table} min-w-[760px]`}>
          <thead>
            <tr className="border-b border-line text-[13px] text-ink-soft">
              <th scope="col" className={adminUi.th}>File</th>
              <th scope="col" className={adminUi.th}>Who can see it</th>
              <th scope="col" className={adminUi.th}>Size</th>
              <th scope="col" className={adminUi.th}>Status</th>
              <th scope="col" className={adminUi.th}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((item) => (
              <tr key={item.id} className="border-b border-line align-top last:border-0">
                <td className={`${adminUi.td} min-w-[220px]`}>
                  <span className="block font-semibold">{item.title}</span>
                  <span className="block text-xs uppercase tracking-[0.14em] text-ink-soft">
                    {item.kind === "pdf" ? "PDF" : item.kind === "image" ? "Picture" : item.kind === "video" ? "Video" : ""}
                  </span>
                  {!item.kind && (
                    <span className="mt-1 block rounded-xl bg-cream p-2 text-rust-dark">
                      Old file type: buyers can&apos;t open it. Delete it, and upload it again as PDF.
                    </span>
                  )}
                  {item.description && <span className="block text-ink-soft">{item.description}</span>}
                </td>
                <td className={adminUi.td}>
                  {item.isFree ? (
                    <>
                      <span className={`${adminUi.badge} bg-ink text-white`}>Free for everyone</span>
                      <span className="mt-1 block text-[13px] text-ink-soft">
                        Button: {endButtons.find((b) => b.value === item.endButton)?.label.replace("No button", "none")}
                      </span>
                    </>
                  ) : (
                    <>Buyers of: {groupNames(item.productSlugs)}</>
                  )}
                </td>
                <td className={`${adminUi.td} whitespace-nowrap`}>{formatBytes(item.sizeBytes)}</td>
                <td className={adminUi.td}>
                  <span className={`${adminUi.badge} ${item.visible ? "bg-peach" : "bg-sand"}`}>{item.visible ? "Shown" : "Hidden"}</span>
                </td>
                <td className={`${adminUi.td} text-right`}>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button type="button" onClick={() => edit(item)} disabled={busy} className={`${adminUi.smallButton()} bg-white`}>
                      Edit
                    </button>
                    {item.visible && item.kind && !item.isFree && (
                      <button type="button" onClick={() => emailBuyers(item)} className={`${adminUi.smallButton()} bg-white`}>
                        Email buyers…
                      </button>
                    )}
                    <button type="button" onClick={() => toggle(item)} className={`${adminUi.smallButton()} bg-white`}>
                      {item.visible ? "Hide" : "Show"}
                    </button>
                    <button type="button" onClick={() => remove(item)} className={`${adminUi.smallButton()} bg-white`}>
                      Delete…
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-soft">No files yet.</td>
              </tr>
            )}
            {!data && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-soft">Loading…</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <form id="vault-form" onSubmit={save} className={`${adminUi.card} flex scroll-mt-6 flex-col gap-5`}>
        <h3 className="m-0 break-words font-serif text-[26px] font-medium">{editing ? `Edit “${editing.title}”` : "Add a file"}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={`flex-col gap-1.5 ${editing ? "hidden" : "flex"}`}>
            <label htmlFor="vault-file" className={adminUi.label}>
              File <span className="font-normal text-ink-soft">(PDF, JPG, PNG, WebP, MP4 or WebM · up to 5 GB)</span>
            </label>
            <input id="vault-file" type="file" accept={VAULT_ACCEPT} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className={`${adminUi.input} h-auto py-2.5`} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="vault-title" className={adminUi.label}>Title <span className="font-normal text-ink-soft">(people see it)</span></label>
            <input id="vault-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className={adminUi.input} />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="vault-desc" className={adminUi.label}>Short description <span className="font-normal text-ink-soft">(optional)</span></label>
            <input id="vault-desc" value={description} maxLength={400} onChange={(e) => setDescription(e.target.value)} className={adminUi.input} />
          </div>
        </div>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className={`${adminUi.label} mb-1.5 p-0`}>Who can see this file?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { free: true, label: "Free for everyone with an account", note: "Shown in “Free for you” on every dashboard." },
              { free: false, label: "Only for buyers", note: "Shown in the members’ vault." },
            ].map((o) => (
              <label key={o.label} className={choice}>
                <input
                  type="radio"
                  name="vault-who"
                  checked={isFree === o.free}
                  onChange={() => setIsFree(o.free)}
                  className="mt-0.5 accent-ink"
                />
                <span>
                  <strong className="block font-semibold">{o.label}</strong>
                  <span className="text-ink-soft">{o.note}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {isFree && (
          <>
            <fieldset className="m-0 min-w-0 border-0 p-0">
              <legend className={`${adminUi.label} mb-1.5 p-0`}>
                Button at the end{" "}
                <span className="font-normal text-ink-soft">(someone who already has it sees the other one)</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {endButtons.map((b) => (
                  <label key={b.label} className={choice}>
                    <input
                      type="radio"
                      name="vault-button"
                      checked={endButton === b.value}
                      onChange={() => setEndButton(b.value)}
                      className="mt-0.5 accent-ink"
                    />
                    {b.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="vault-cover" className={adminUi.label}>
                {editing?.coverKey ? "New cover picture" : "Cover picture"}{" "}
                <span className="font-normal text-ink-soft">
                  (optional · JPG, PNG or WebP, wide like a YouTube cover · a PDF uses its first page without one)
                </span>
              </label>
              <input
                id="vault-cover"
                type="file"
                accept={COVER_ACCEPT}
                onChange={(e) => setCover(e.target.files?.[0] ?? null)}
                className={`${adminUi.input} h-auto py-2.5`}
              />
            </div>
          </>
        )}
        <fieldset className={`m-0 min-w-0 flex-col gap-2 border-0 p-0 ${isFree ? "hidden" : "flex"}`}>
          <legend className={`${adminUi.label} mb-1.5 p-0`}>Show to buyers of</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {data &&
              buyerGroups.map((g) => {
                const slugs = groupSlugs(g.match);
                if (slugs.length === 0) return null;
                return (
                  <label
                    key={g.label}
                    className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[14px] border border-field bg-white px-3.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-peach"
                  >
                    <input
                      type="checkbox"
                      checked={slugs.every((s) => products.includes(s))}
                      onChange={(e) =>
                        setProducts((list) =>
                          e.target.checked
                            ? [...new Set([...list, ...slugs])]
                            : list.filter((s) => !slugs.includes(s)),
                        )
                      }
                      className="accent-ink"
                    />
                    {g.label}
                  </label>
                );
              })}
          </div>
        </fieldset>
        <label className={`cursor-pointer items-start gap-2.5 text-sm ${isFree || editing ? "hidden" : "flex"}`}>
          <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="mt-0.5 accent-ink" />
          <span>
            <strong className="font-semibold">Email the people who can see this file</strong>
            <span className="block text-ink-soft">
              &ldquo;New for you in the members&apos; vault&rdquo;, with a button to open it. Only people with active access to the
              groups above.
            </span>
          </span>
        </label>
        {progress !== null && <Progress share={progress} />}
        {error && <p role="alert" className={adminUi.error}>{error}</p>}
        {notice && <p role="status" className={adminUi.success}>{notice}</p>}
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={
              busy ||
              title.trim().length < 2 ||
              (!isFree && products.length === 0) ||
              (!editing && (!file || !data?.directUploads)) ||
              (Boolean(cover) && !data?.directUploads)
            }
            className={adminUi.smallButton("dark")}
          >
            {busy ? (editing ? "Saving…" : "Uploading…") : editing ? "Save changes" : isFree ? "Upload and make it free" : "Upload to the vault"}
          </button>
          {editing && (
            <button type="button" onClick={clearForm} disabled={busy} className={`${adminUi.smallButton()} bg-white`}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </Section>
  );
}

/** Nightly encrypted database backups: last run, stored copies, and "Back up now". */
function Backups() {
  const [status, setStatus] = useState<BackupStatus | null>(null);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    filesApi.backups().then(setStatus, (e) => setError(adminErrorMessage(e)));
  }, [reload]);

  async function runNow() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await filesApi.runBackup();
      setNotice(`Backup saved (${formatBytes(r.sizeBytes)}).`);
      setReload((n) => n + 1);
    } catch (e) {
      setError(adminErrorMessage(e));
    }
    setBusy(false);
  }

  return (
    <Section title="Database backups">
      <div className={`${adminUi.card} flex flex-col gap-4`}>
        {!status ? (
          <p className="m-0 text-[15px]">Loading…</p>
        ) : (
          <>
            <p className="m-0 text-[15px]">
              {status.enabled
                ? `Every night after 3 am, the whole database is copied, encrypted and saved to ${status.where}. The last ${status.keepDays} days are kept.`
                : "Backups are OFF: the backend has no BACKUP_ENCRYPTION_KEY."}
            </p>
            {status.last && (
              <p className={status.last.ok ? adminUi.success : adminUi.error}>
                Last backup {status.last.ok ? "worked" : "FAILED"}: {formatIstDateTime(status.last.at)} IST
                {status.last.ok ? `, ${formatBytes(status.last.sizeBytes)}` : ` — ${status.last.error}`}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={runNow} disabled={busy || !status.enabled} className={adminUi.smallButton("dark")}>
                {busy ? "Backing up…" : "Back up now"}
              </button>
              <span className="text-sm text-ink-soft">
                {status.count} stored ({status.environment})
              </span>
            </div>
            {status.backups.length > 0 && (
              <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
                {status.backups.slice(0, 10).map((b) => (
                  <li key={b.key} className="flex flex-wrap justify-between gap-2 border-b border-line py-1.5 last:border-0">
                    <span>{formatIstDateTime(b.createdAt)} IST</span>
                    <span className="text-ink-soft">{formatBytes(b.sizeBytes)}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {error && <p role="alert" className={adminUi.error}>{error}</p>}
        {notice && <p role="status" className={adminUi.success}>{notice}</p>}
      </div>
    </Section>
  );
}
