import { getAllPosts, getPost } from "@/lib/blog";
import { FAQ_ITEMS } from "@/lib/faq";
import { getSitePages, SITE_DESCRIPTION, SITE_URL, type SitePage } from "@/lib/site-pages";

/*
 * Builds /llms.txt (an index of links) and /llms-full.txt (the same overview
 * plus the FAQ and every blog post in full) from one set of sections, so the
 * two files can't disagree.
 */

const INTRO = `# Krylox

> ${SITE_DESCRIPTION}

Krylox is an engineering-led consultancy specializing in MLOps and AI inference optimization. We embed with client teams, write the code, and own the outcome — from audit to production in weeks. Serving clients across EMEA, UAE, India, and the United States.`;

const SERVICES = `## Services

- **Extreme Inference Optimization**: Latency and cost reduction using quantization, TensorRT, ONNX, and Triton Inference Server
- **End-to-End MLOps Pipelines**: CI/CD for ML, feature stores, retraining loops, canary deployments, and observability
- **Data Drift & Silent Failure Protection**: Live statistical monitoring, prediction logging, and automated redeployment pipelines
- **Reproducibility Debt Elimination**: Immutable containers, exact dependency pinning, and IaC to eliminate deployment inconsistencies
- **Managed GPU Hosting**: Deploy your optimized model on Krylox GPU infrastructure. Plans start from a single day, pay only for what you use. ${SITE_URL}/#hosting`;

const CONTACT = `## Contact

- Website: ${SITE_URL}
- Email: hello@krylox.ai
- [LinkedIn](https://www.linkedin.com/company/krylox)
- [GitHub](https://github.com/krylox-llp)`;

const FULL_TEXT_POINTER = `## Full text

- [llms-full.txt](${SITE_URL}/llms-full.txt): This overview plus the FAQ and the full text of every blog post`;

function links(heading: string, pages: SitePage[]): string {
  const lines = pages.map((p) =>
    p.description ? `- [${p.title}](${p.url}): ${p.description}` : `- [${p.title}](${p.url})`,
  );
  return `## ${heading}\n\n${lines.join("\n")}`;
}

function pagesIn(section: SitePage["llmsSection"]): SitePage[] {
  return getSitePages().filter((p) => p.llmsSection === section);
}

function faq(): string {
  const items = FAQ_ITEMS.map((item) => `### ${item.q}\n\n${item.a}`);
  return `## Frequently asked questions\n\n${items.join("\n\n")}`;
}

/** Each post's body with its headings pushed down two levels, so they nest under the post's own heading. */
function fullPosts(): string {
  const posts = getAllPosts().flatMap((meta) => {
    const post = getPost(meta.slug);
    if (!post) return [];
    const body = post.content
      .trim()
      .split("\n")
      .reduce<{ lines: string[]; inCode: boolean }>(
        ({ lines, inCode }, line) => {
          const fence = line.trimStart().startsWith("```");
          const shifted = !inCode && !fence && /^#{1,4} /.test(line) ? `##${line}` : line;
          return { lines: [...lines, shifted], inCode: fence ? !inCode : inCode };
        },
        { lines: [], inCode: false },
      ).lines.join("\n");
    return [
      `### ${post.title}\n\nURL: ${SITE_URL}/blog/${post.slug}\nPublished: ${post.date}\n\n> ${post.description}\n\n${body}`,
    ];
  });
  return `## Blog posts (full text)\n\n${posts.join("\n\n---\n\n")}`;
}

export function buildLlmsTxt(): string {
  return [
    INTRO,
    links("Main pages", pagesIn("main")),
    SERVICES,
    links("Blog posts", pagesIn("blog")),
    CONTACT,
    FULL_TEXT_POINTER,
    links("Optional", pagesIn("optional")),
  ].join("\n\n");
}

export function buildLlmsFullTxt(): string {
  return [
    INTRO,
    links("Main pages", pagesIn("main")),
    SERVICES,
    faq(),
    CONTACT,
    fullPosts(),
  ].join("\n\n");
}
