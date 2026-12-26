import type { Metadata } from "next";
import CommunityPage from "@/components/CommunityPage";
import JsonLd from "@/components/JsonLd";
import TrackEvent from "@/components/tracking/TrackEvent";
import { community, communityPath } from "@/content/community";
import { pageMetadata } from "@/lib/seo";
import { productGraph } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: community.metaTitle,
  description: community.metaDescription,
  path: communityPath,
});

export default function VideoCoursePage() {
  return (
    <>
      <JsonLd data={productGraph(community, communityPath)} />
      <TrackEvent name="view_item" params={{ item_name: community.title }} />
      <CommunityPage />
    </>
  );
}
