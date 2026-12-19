import type { Metadata } from "next";
import PdfReader from "@/components/courses/PdfReader";

export const metadata: Metadata = {
  title: "The Acenshun Guidebook",
  robots: { index: false },
};

export default function PdfCourseReaderPage() {
  return <PdfReader />;
}
