import { getSitePages, SITE_URL, type SitePage } from "@/lib/site-pages";

export const dynamic = "force-static";

const INTRO = `# Krylox

> MLOps & AI Inference Optimization Consulting. We make production AI models up to 10x faster and up to 60% cheaper.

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

function links(heading: string, pages: SitePage[]): string {
  const lines = pages.map((p) =>
    p.description ? `- [${p.title}](${p.url}): ${p.description}` : `- [${p.title}](${p.url})`,
  );
  return `## ${heading}\n\n${lines.join("\n")}`;
}

export function GET() {
  const pages = getSitePages();
  const of = (s: SitePage["llmsSection"]) => pages.filter((p) => p.llmsSection === s);

  const body = [
    INTRO,
    links("Main pages", of("main")),
    SERVICES,
    links("Blog posts", of("blog")),
    CONTACT,
    links("Optional", of("optional")),
  ].join("\n\n");

  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
