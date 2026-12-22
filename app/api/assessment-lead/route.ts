import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import { isEmail, readJsonObject, singleLine, stringField } from "@/lib/request-body";

const isRateLimited = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 });

/** More dimensions than the assessment has, so a real submission always fits. */
const MAX_SCORE_ENTRIES = 20;

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  return apiKey ? new Resend(apiKey) : null;
}

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

/** The per-dimension scores, or null if they aren't a small map of short keys to numbers. */
function parseScores(value: unknown): Record<string, number> | null {
  if (value === undefined) return {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value);
  if (entries.length > MAX_SCORE_ENTRIES) return null;
  for (const [key, score] of entries) {
    if (key.length > 50 || typeof score !== "number" || !Number.isFinite(score)) return null;
  }
  return Object.fromEntries(entries) as Record<string, number>;
}

/*
 * The client ignores this endpoint's response and shows results regardless,
 * so failures can return real error statuses: they show up in Vercel's logs
 * and monitoring instead of being hidden behind a 200.
 */
export async function POST(req: NextRequest) {
  if (isRateLimited(clientIp(req))) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const body = await readJsonObject(req);
  if (!body) return badRequest("Invalid request body.");

  const name = stringField(body.name, 200);
  const email = stringField(body.email, 254);
  const company = stringField(body.company, 200);
  const levelName = stringField(body.levelName, 100);
  const level = body.level;
  const scores = parseScores(body.scores);

  if (name === null || email === null || company === null || levelName === null || scores === null) {
    return badRequest("A field is invalid or too long.");
  }
  if (!isEmail(email)) return badRequest("Invalid email address.");
  if (typeof level !== "number" || !Number.isInteger(level) || level < 0 || level > 10) {
    return badRequest("Invalid level.");
  }

  const resend = getResendClient();
  if (!resend) {
    console.error("RESEND_API_KEY is not configured.");
    return NextResponse.json({ error: "Email service is not configured." }, { status: 500 });
  }

  const scoreLines = Object.keys(scores).length
    ? Object.entries(scores)
        .map(([dim, score]) => `  ${dim}: L${score}`)
        .join("\n")
    : "—";

  const { error } = await resend.emails.send({
    from: "Krylox Assessment <hello@krylox.ai>",
    to: "hello@krylox.ai",
    replyTo: email,
    subject: singleLine(
      `MLOps Assessment lead — ${name || "unnamed"} scored Level ${level} (${levelName})`,
    ),
    text: [
      `Name: ${name || "—"}`,
      `Email: ${email}`,
      `Company: ${company || "—"}`,
      ``,
      `Result: Level ${level} — ${levelName}`,
      ``,
      `Scores by dimension:`,
      scoreLines,
    ].join("\n"),
  });

  if (error) {
    console.error("Resend error, assessment lead not delivered:", error);
    return NextResponse.json({ error: "Failed to send." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
