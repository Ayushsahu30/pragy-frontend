import type { Metadata } from "next";
import AdminFiles from "@/components/admin/AdminFiles";

export const metadata: Metadata = {
  title: "Files & backups · Admin",
  robots: { index: false },
};

export default function Page() {
  return <AdminFiles />;
}
