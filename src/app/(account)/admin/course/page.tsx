import type { Metadata } from "next";
import AdminCourse from "@/components/admin/AdminCourse";

export const metadata: Metadata = {
  title: "PDF course · Admin",
  robots: { index: false },
};

export default function Page() {
  return <AdminCourse />;
}
