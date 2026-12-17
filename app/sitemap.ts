import { MetadataRoute } from "next";
import { getSitePages } from "@/lib/site-pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return getSitePages().flatMap(({ url, sitemap }) =>
    sitemap ? [{ url, ...sitemap }] : [],
  );
}
