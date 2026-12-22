import { buildLlmsTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return new Response(`${buildLlmsTxt()}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
