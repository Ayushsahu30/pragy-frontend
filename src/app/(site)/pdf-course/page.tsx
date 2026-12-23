import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { productGraph } from "@/lib/structured-data";
import CourseBuyBox from "@/components/payments/CourseBuyBox";
import ProductPage from "@/components/ProductPage";
import { products } from "@/content/products";

const product = products.pdfCourse;

const path = "/pdf-course";

export const metadata: Metadata = pageMetadata({
  title: product.metaTitle,
  description: product.metaDescription,
  path,
});

export default function PdfCoursePage() {
  return (
    <>
      <JsonLd data={productGraph(product, path)} />
      <ProductPage product={product} buyBox={<CourseBuyBox product={product} />} />
    </>
  );
}
