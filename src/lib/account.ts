import { ApiError, call } from "@/lib/auth";

/** My account data from the backend: what the user owns, badges, payments, vault. */

export type AccountOverview = {
  products: { slug: string; name: string; startsAt: string; endsAt: string | null; active: boolean }[];
  badges: { label: string; productSlug: string; endsAt: string | null }[];
  stats: { activeCourses: number; upcomingWebinars: number; payments: number };
};

export type OrderListItem = {
  id: string;
  status: "PAID" | "REFUNDED";
  amountPaise: number;
  item: string;
  productSlug: string;
  paidAt: string | null;
};

/** Files (free ones and the vault's) are shown on the website only, never downloaded. */
export type VaultKind = "pdf" | "image" | "video";

export type VaultItem = {
  id: string;
  title: string;
  description: string | null;
  kind: VaultKind;
  /** Free for everyone with an account; otherwise a buyer's bonus file. */
  isFree: boolean;
  /** "page": the PDF's first page; "picture": chosen by an admin; null: none. */
  cover: "page" | "picture" | null;
  pageCount: number | null;
  durationSeconds: number | null;
};

/** What a free file offers at the end (never something the person already has). */
export type Offer = "guidebook" | "community";

export type VaultItemInfo = Pick<VaultItem, "id" | "title" | "description" | "kind" | "isFree" | "pageCount"> & {
  offer: Offer | null;
};

export const accountApi = {
  overview: () => call<AccountOverview>("/account/overview"),
  orders: () => call<{ orders: OrderListItem[] }>("/payments/orders"),
  vault: () => call<{ items: VaultItem[] }>("/vault"),
};

/** A watermarked picture from the backend (a vault PDF page or picture). */
async function fetchPicture(path: string): Promise<Blob> {
  const res = await fetch(`/api${path}`, { credentials: "same-origin", cache: "no-store" });
  if (res.ok) return res.blob();
  const body = (await res.json().catch(() => null)) as { code?: string; message?: string } | null;
  throw new ApiError(body?.code ?? `HTTP_${res.status}`, body?.message ?? "This could not be loaded.", res.status);
}

export const vaultApi = {
  info: (id: string) => call<VaultItemInfo>(`/vault/${encodeURIComponent(id)}`),
  page: (id: string, page: number) => fetchPicture(`/vault/${encodeURIComponent(id)}/pages/${page}`),
  coverSrc: (id: string) => `/api/vault/${encodeURIComponent(id)}/cover`,
  image: (id: string) => fetchPicture(`/vault/${encodeURIComponent(id)}/image`),
  /** The video address for the website's own player (played in pieces, never downloaded). */
  videoSrc: (id: string) => `/api/vault/${encodeURIComponent(id)}/video`,
};

export const vaultKindLabel: Record<VaultKind, string> = { pdf: "PDF", image: "Picture", video: "Video" };

/** "1.2 MB", "340 KB". */
export function formatSize(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

/** "21 Dec 2026", in Indian time. */
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));
