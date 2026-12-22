import { buildLlmsFullTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return new Response(`${buildLlmsFullTxt()}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
