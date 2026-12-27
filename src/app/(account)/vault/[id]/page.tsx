import type { Metadata } from "next";
import { Suspense } from "react";
import VaultViewer from "@/components/account/VaultViewer";

export const metadata: Metadata = {
  title: "Read and watch",
  robots: { index: false },
};

export default function VaultItemPage() {
  return (
    <Suspense>
      <VaultViewer />
    </Suspense>
  );
}
