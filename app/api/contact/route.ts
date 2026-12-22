import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import { isEmail, readJsonObject, singleLine, stringField } from "@/lib/request-body";

const isRateLimited = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  return apiKey ? new Resend(apiKey) : null;
}

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function POST(req: NextRequest) {
  if (isRateLimited(clientIp(req))) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

  const body = await readJsonObject(req);
  if (!body) return badRequest("Invalid request body.");

  // Bot trap: pretend success so the bot moves on.
  if (body.honeypot) return NextResponse.json({ ok: true });

  const firstName = stringField(body.firstName, 100);
  const lastName = stringField(body.lastName, 100);
  const email = stringField(body.email, 254);
  const company = stringField(body.company, 200);
  const service = stringField(body.service, 100);
  const message = stringField(body.message, 5000);

  if (
    firstName === null ||
    lastName === null ||
    email === null ||
    company === null ||
    service === null ||
    message === null
  ) {
    return badRequest("A field is too long.");
  }
  if (!firstName || !message) return badRequest("Missing required fields.");
  if (!isEmail(email)) return badRequest("Invalid email address.");

  const resend = getResendClient();
  if (!resend) {
    console.error("RESEND_API_KEY is not configured.");
    return NextResponse.json(
      { error: "Email service is not configured." },
      { status: 500 },
    );
  }

  const fullName = [firstName, lastName].filter(Boolean).join(" ");

  const { error } = await resend.emails.send({
    from: "Krylox Contact Form <hello@krylox.ai>",
    to: "hello@krylox.ai",
    replyTo: email,
    subject: singleLine(`New enquiry from ${fullName} — ${company || "unknown company"}`),
    text: [
      `Name: ${fullName}`,
      `Email: ${email}`,
      `Company: ${company || "—"}`,
      `Service: ${service || "—"}`,
      ``,
      message,
    ].join("\n"),
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json({ error: "Failed to send." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
