import type { Metadata } from "next";
import AdminCoaching from "@/components/admin/AdminCoaching";

export const metadata: Metadata = {
  title: "Coaching & Skool · Admin",
  robots: { index: false },
};

export default function Page() {
  return <AdminCoaching />;
}
