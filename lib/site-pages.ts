import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";

export const SITE_URL = "https://krylox.ai";

/** Canonical site description: meta, Open Graph, Twitter, JSON-LD and llms.txt all use this one string. */
export const SITE_DESCRIPTION =
  "Krylox LLP advises on MLOps strategy and inference architecture, and hosts models on our own GPU fleet. Serving EMEA, UAE, India, and the US.";

type SitemapEntry = MetadataRoute.Sitemap[number];

export type SitePage = {
  url: string;
  title: string;
  /** One-line summary used in llms.txt. */
  description: string;
  /** Section of llms.txt the page is listed under. */
  llmsSection: "main" | "blog" | "optional";
  /** Present only for pages that belong in sitemap.xml (not #anchors or legal pages). */
  sitemap?: Pick<SitemapEntry, "lastModified" | "changeFrequency" | "priority">;
};

/**
 * Single source of truth for the site's public pages.
 * Consumed by app/sitemap.ts and app/llms.txt/route.ts so the two can't drift:
 * every sitemap entry is also listed in llms.txt.
 */
export function getSitePages(): SitePage[] {
  const now = new Date();

  const mainPages: SitePage[] = [
    {
      url: SITE_URL,
      title: "Home",
      description: "Overview of Krylox, our process, GPU hosting, and tech stack",
      llmsSection: "main",
      sitemap: { lastModified: now, changeFrequency: "monthly", priority: 1 },
    },
    {
      url: `${SITE_URL}/#services`,
      title: "Services",
      description: "Inference optimization, MLOps pipelines, drift protection, and reproducibility",
      llmsSection: "main",
    },
    {
      url: `${SITE_URL}/blog`,
      title: "Blog",
      description: "Engineering articles on LLM inference, model serving, and MLOps",
      llmsSection: "main",
      sitemap: { lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    },
    {
      url: `${SITE_URL}/mlops-maturity`,
      title: "MLOps Maturity Assessment",
      description:
        "Free 8-question self-assessment based on the Microsoft MLOps Maturity Model, with a maturity score and roadmap",
      llmsSection: "main",
      sitemap: { lastModified: now, changeFrequency: "yearly", priority: 0.9 },
    },
    {
      url: `${SITE_URL}/#contact`,
      title: "Contact",
      description: "Send an enquiry about your ML stack; we respond within 24 hours",
      llmsSection: "main",
    },
  ];

  const blogPages: SitePage[] = getAllPosts().map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    title: post.title,
    description: post.description,
    llmsSection: "blog",
    sitemap: { lastModified: new Date(post.date), changeFrequency: "yearly", priority: 0.7 },
  }));

  const optionalPages: SitePage[] = [
    { url: `${SITE_URL}/privacy`, title: "Privacy Policy", description: "", llmsSection: "optional" },
    { url: `${SITE_URL}/terms`, title: "Terms", description: "", llmsSection: "optional" },
  ];

  return [...mainPages, ...blogPages, ...optionalPages];
}
