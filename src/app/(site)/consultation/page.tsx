import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { productGraph } from "@/lib/structured-data";
import CallBuyBox from "@/components/payments/CallBuyBox";
import ProductPage from "@/components/ProductPage";
import { products } from "@/content/products";

const product = products.consultation;

const path = "/consultation";

export const metadata: Metadata = pageMetadata({
  title: product.metaTitle,
  description: product.metaDescription,
  path,
});

export default function ConsultationPage() {
  return (
    <>
      <JsonLd data={productGraph(product, path)} />
      <ProductPage product={product} buyBox={<CallBuyBox product={product} slug="consultation" />} />
    </>
  );
}
