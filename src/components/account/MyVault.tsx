"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui";
import { accountApi, type VaultItem, vaultKindLabel } from "@/lib/account";

export type MyVaultState = { items: VaultItem[] | null; failed: boolean };

/** Loads the files this user may see, free ones included. Shared by "Free for you", "Members' vault" and the menu. */
export function useMyVault(enabled: boolean): MyVaultState {
  const [state, setState] = useState<MyVaultState>({ items: null, failed: false });
  useEffect(() => {
    if (!enabled) return;
    accountApi.vault().then(
      (r) => setState({ items: r.items, failed: false }),
      () => setState({ items: null, failed: true }),
    );
  }, [enabled]);
  return state;
}

/** The buyers' bonus files (free files have their own section). */
const bonusItems = (state: MyVaultState) => (state.items ?? []).filter((i) => !i.isFree);

/** True when there is something to show in the vault section. */
export const showsVault = (state: MyVaultState) => state.failed || bonusItems(state).length > 0;

/**
 * Dashboard section: bonus files for members. Hidden when there are none.
 * The backend only sends the files this user's active access allows. They
 * open on the website only (with the member's email on them), never as downloads.
 */
export default function MyVault({ state, sectionTitle }: { state: MyVaultState; sectionTitle: string }) {
  if (!showsVault(state)) return null;

  return (
    <section id="vault" aria-labelledby="dash-vault" className="flex scroll-mt-6 flex-col gap-4">
      <h2 id="dash-vault" className={sectionTitle}>
        Members&apos; vault
      </h2>
      {state.failed ? (
        <p className="m-0 text-[15px] text-ink-soft">Your vault could not be loaded. Please refresh the page.</p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-4 p-0">
          {bonusItems(state).map((item) => (
            <li key={item.id} className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-6">
              <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-rust">
                Bonus {vaultKindLabel[item.kind].toLowerCase()}
              </p>
              <h3 className="m-0 font-serif text-[24px] font-medium leading-[1.15]">{item.title}</h3>
              {item.description && <p className="m-0 text-sm text-ink-soft">{item.description}</p>}
              <Link href={`/vault/${encodeURIComponent(item.id)}`} className={buttonClass("outline", "mt-auto min-h-[46px] bg-white px-5")}>
                {item.kind === "video" ? "Watch" : "Open"}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
