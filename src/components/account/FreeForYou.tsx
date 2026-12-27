import Image from "next/image";
import Link from "next/link";
import type { MyVaultState } from "@/components/account/MyVault";
import { BrandMark } from "@/components/BrandLogo";
import { buttonClass } from "@/components/ui";
import { vaultApi, type VaultItem, vaultKindLabel } from "@/lib/account";

/** The files that are free for everyone with an account. */
export const freeItems = (state: MyVaultState) => (state.items ?? []).filter((i) => i.isFree);

/** "14 pages", "9 min", "45 sec" (nothing when not known). */
function length(item: VaultItem): string {
  if (item.kind === "pdf" && item.pageCount) return ` · ${item.pageCount} ${item.pageCount === 1 ? "page" : "pages"}`;
  if (item.kind === "video" && item.durationSeconds) {
    const s = item.durationSeconds;
    return ` · ${s < 60 ? `${s} sec` : `${Math.round(s / 60)} min`}`;
  }
  return "";
}

/** The card's picture: the PDF's first page, the admin's cover picture, or a plain Acenshun cover. */
function Cover({ item }: { item: VaultItem }) {
  const src = vaultApi.coverSrc(item.id);
  return (
    <div className={`relative flex aspect-video items-start justify-center overflow-hidden ${item.cover === "page" ? "bg-sand" : "bg-ink"}`}>
      {item.cover === "page" ? (
        <Image
          src={src}
          alt=""
          width={480}
          height={680}
          unoptimized
          className="mt-[6%] h-auto w-[36%] rounded-t-md bg-white shadow-[0_10px_30px_rgba(72,60,50,0.18)]"
        />
      ) : item.cover === "picture" ? (
        <Image src={src} alt="" fill unoptimized className="object-cover" />
      ) : (
        <span className="flex h-full items-center">
          <BrandMark tone="silver" height={72} />
        </span>
      )}
      {item.kind === "video" && (
        <span aria-hidden="true" className="absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-peach text-ink">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
          </svg>
        </span>
      )}
    </div>
  );
}

/** Dashboard section: free PDFs and videos for every account. Hidden when there are none. */
export default function FreeForYou({ items, sectionTitle }: { items: VaultItem[]; sectionTitle: string }) {
  if (items.length === 0) return null;
  return (
    <section id="free" aria-labelledby="dash-free" className="flex scroll-mt-6 flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h2 id="dash-free" className={sectionTitle}>
          Free for you
        </h2>
        <p className="m-0 text-[15px] text-ink-soft">A gift from Pragy. Yours to read and watch any time.</p>
      </div>
      <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white">
            <Cover item={item} />
            <div className="flex flex-1 flex-col gap-2.5 p-6">
              <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-rust">
                Free {vaultKindLabel[item.kind]}
                {length(item)}
              </p>
              <h3 className="m-0 break-words font-serif text-[28px] font-medium leading-[1.15]">{item.title}</h3>
              {item.description && <p className="m-0 break-words text-[15px] text-ink-soft">{item.description}</p>}
              <Link href={`/vault/${encodeURIComponent(item.id)}`} className={buttonClass("dark", "mt-auto min-h-[50px] px-5")}>
                {item.kind === "video" ? "Watch free" : item.kind === "pdf" ? "Read free" : "Open"}
                <span className="sr-only">: {item.title}</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
