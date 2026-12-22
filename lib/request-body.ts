import type { NextRequest } from "next/server";

/** Largest JSON body either form endpoint accepts. Real submissions are a few KB. */
const MAX_BODY_BYTES = 16 * 1024;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Reads the request body as a JSON object.
 * Returns null when it is too large, not valid JSON, or not an object.
 */
export async function readJsonObject(req: NextRequest): Promise<Record<string, unknown> | null> {
  const declaredLength = Number(req.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return null;

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return null;
  }
  if (raw.length > MAX_BODY_BYTES) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * A trimmed string field no longer than maxLength.
 * Returns "" for a missing or non-string value, and null when the value is too long.
 */
export function stringField(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed.length > maxLength ? null : trimmed;
}

/** A single-line string safe to put in an email subject: line breaks become spaces. */
export function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ");
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}
