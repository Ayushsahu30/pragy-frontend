import type { Metadata } from "next";
import AdminCourse from "@/components/admin/AdminCourse";

export const metadata: Metadata = {
  title: "Guidebook · Admin",
  robots: { index: false },
};

export default function Page() {
  return <AdminCourse />;
}
