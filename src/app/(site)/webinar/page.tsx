import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import WebinarBuyBox from "@/components/payments/WebinarBuyBox";
import ProductPage from "@/components/ProductPage";
import { products } from "@/content/products";

const product = products.webinar;

export const metadata: Metadata = pageMetadata({
  title: product.metaTitle,
  description: product.metaDescription,
  path: "/webinar",
});

export default function WebinarPage() {
  return <ProductPage product={product} buyBox={<WebinarBuyBox />} />;
}
