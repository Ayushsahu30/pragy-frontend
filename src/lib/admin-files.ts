import { call } from "@/lib/auth";

/** Admin: members' vault files, database backups, and upload links (vault and PDF course lessons). */

export type VaultItem = {
  id: string;
  title: string;
  description: string | null;
  fileKey: string;
  contentType: string;
  sizeBytes: number;
  productSlugs: string[];
  visible: boolean;
  sortOrder: number;
  createdAt: string;
  /** Free for everyone with an account; productSlugs is then empty. */
  isFree: boolean;
  /** The button at the end of a free file. */
  endButton: VaultButton | null;
  coverKey: string | null;
  pageCount: number | null;
  durationSeconds: number | null;
  /** How buyers see it; null = an old file type they can no longer open. */
  kind: "pdf" | "image" | "video" | null;
};

export type VaultButton = "GUIDEBOOK" | "COMMUNITY";

/** What the add and edit form saves. `coverUpload`: the upload key of a new cover picture. */
type VaultDetails = {
  title: string;
  description?: string;
  productSlugs?: string[];
  isFree: boolean;
  endButton?: VaultButton | null;
  coverUpload?: string;
};

export const COVER_ACCEPT = "image/jpeg,image/png,image/webp";

/** File types the vault accepts (shown on the website, never downloaded). */
export const VAULT_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp,video/mp4,video/webm";

export type BackupStatus = {
  enabled: boolean;
  where: string;
  environment: string;
  keepDays: number;
  last: { at: string; ok: boolean; key?: string; sizeBytes?: number; error?: string } | null;
  backups: { key: string; sizeBytes: number; createdAt: string }[];
  count: number;
};

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const filesApi = {
  vault: () =>
    call<{ items: VaultItem[]; products: { slug: string; name: string }[]; directUploads: boolean }>("/admin/vault"),
  /** `notify`: also email the people who can see the new file. */
  addVault: (body: VaultDetails & { key: string; productSlugs: string[]; durationSeconds?: number; notify?: boolean }) =>
    call<VaultItem & { emailed: number }>("/admin/vault", json("POST", body)),
  /** How many people can see a vault file right now. */
  vaultRecipients: (id: string) => call<{ count: number }>(`/admin/vault/${encodeURIComponent(id)}/recipients`),
  /** Emails them "new for you" (in the background). */
  notifyVault: (id: string) =>
    call<{ emailed: number }>(`/admin/vault/${encodeURIComponent(id)}/notify`, json("POST")),
  /** How many people have the PDF course right now. */
  courseRecipients: () => call<{ count: number }>("/admin/course-pdf/recipients"),
  /** Emails them "your PDF course is updated" (in the background). */
  notifyCourse: () => call<{ emailed: number }>("/admin/course-pdf/notify", json("POST")),
  updateVault: (id: string, body: Partial<VaultDetails & Pick<VaultItem, "visible" | "sortOrder">>) =>
    call<VaultItem>(`/admin/vault/${encodeURIComponent(id)}`, json("PATCH", body)),
  deleteVault: (id: string) => call<{ id: string }>(`/admin/vault/${encodeURIComponent(id)}`, json("DELETE")),
  backups: () => call<BackupStatus>("/admin/backups"),
  runBackup: () => call<{ key: string; sizeBytes: number }>("/admin/backups/run", json("POST")),
};

/**
 * Uploads a file straight to private storage (R2): asks the backend for a
 * one-time link, then sends the file there, reporting progress (0 to 1).
 * Returns the storage key to confirm with the backend.
 */
export async function uploadFile(
  purpose: "course-pdf" | "vault",
  file: File,
  onProgress: (share: number) => void,
): Promise<string> {
  const contentType = file.type || "application/octet-stream";
  const { key, uploadUrl } = await call<{ key: string; uploadUrl: string }>(
    "/admin/uploads",
    json("POST", { purpose, fileName: file.name, contentType, sizeBytes: file.size }),
  );
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload failed (${xhr.status}). Please try again.`));
    xhr.onerror = () =>
      reject(new Error("Upload failed: the storage did not accept it. Check the R2 CORS rule, then try again."));
    xhr.send(file);
  });
  return key;
}

/** A video file's length in whole seconds, or undefined when the browser can't tell. */
export function videoSeconds(file: File): Promise<number | undefined> {
  if (!file.type.startsWith("video/")) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const finish = (seconds?: number) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(seconds && Number.isFinite(seconds) ? Math.max(1, Math.round(seconds)) : undefined);
    };
    const timer = setTimeout(finish, 8000);
    video.preload = "metadata";
    video.onloadedmetadata = () => finish(video.duration);
    video.onerror = () => finish();
    video.src = url;
  });
}

/** "12.4 MB" */
export function formatBytes(n: number | null | undefined): string {
  if (!n) return "0 KB";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
