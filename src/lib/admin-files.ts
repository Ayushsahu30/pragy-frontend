import { call } from "@/lib/auth";

/** Admin: course PDF, members' vault files and database backups. */

export type CoursePdfInfo = {
  uploaded: boolean;
  sizeBytes: number | null;
  pageCount: number | null;
  where: string;
  directUploads: boolean;
};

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
  /** How buyers see it; null = an old file type they can no longer open. */
  kind: "pdf" | "image" | "video" | null;
};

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
  coursePdf: () => call<CoursePdfInfo>("/admin/course-pdf"),
  setCoursePdf: (key: string) =>
    call<{ pageCount: number; sizeBytes: number }>("/admin/course-pdf", json("POST", { key })),
  vault: () =>
    call<{ items: VaultItem[]; products: { slug: string; name: string }[]; directUploads: boolean }>("/admin/vault"),
  /** `notify`: also email the people who can see the new file. */
  addVault: (body: { key: string; title: string; description?: string; productSlugs: string[]; notify?: boolean }) =>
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
  updateVault: (id: string, body: Partial<Pick<VaultItem, "title" | "description" | "productSlugs" | "visible" | "sortOrder">>) =>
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

/** "12.4 MB" */
export function formatBytes(n: number | null | undefined): string {
  if (!n) return "0 KB";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
