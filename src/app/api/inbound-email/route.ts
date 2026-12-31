import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { mailConfig } from "@/lib/mail";
import { matchInbound, storeInbound } from "@/lib/inbound";

export const dynamic = "force-dynamic";

/** Verify a Svix-style signature (the scheme Resend webhooks use). */
function verify(secret: string, id: string, ts: string, payload: string, sigHeader: string) {
  const t = Number(ts);
  if (!id || !t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${payload}`).digest();
  return sigHeader.split(" ").some((part) => {
    const [v, sig] = part.split(",");
    if (v !== "v1" || !sig) return false;
    const got = Buffer.from(sig, "base64");
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

const addr = (s: unknown) => (typeof s === "string" ? s : "");

export async function POST(request: Request) {
  const { secret, key } = mailConfig();
  const sb = createAdminClient();
  if (!secret || !sb || !key) return NextResponse.json({ error: "Receiving is not set up" }, { status: 501 });

  const raw = await request.text();
  const ok = verify(
    secret,
    request.headers.get("svix-id") ?? "",
    request.headers.get("svix-timestamp") ?? "",
    raw,
    request.headers.get("svix-signature") ?? "",
  );
  if (!ok) return NextResponse.json({ error: "Bad signature" }, { status: 401 });

  const evt = JSON.parse(raw) as { type?: string; data?: Record<string, unknown> };
  if (evt.type !== "email.received" || !evt.data) return NextResponse.json({ ok: true, ignored: true });
  const d = evt.data;
  const emailId = String(d.email_id ?? "");
  if (!emailId) return NextResponse.json({ ok: true, ignored: true });

  // The webhook carries no body, so fetch the full message.
  let text = "";
  let headers: Record<string, string> = {};
  try {
    const r = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(emailId)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (r.ok) {
      const m = (await r.json()) as { text?: string; html?: string; headers?: Record<string, string> };
      text = m.text || (m.html ?? "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
      headers = Object.fromEntries(Object.entries(m.headers ?? {}).map(([k, v]) => [k.toLowerCase(), String(v)]));
    }
  } catch { /* store the message without a body */ }
  if (!text) text = "(The message body could not be fetched. Open the email in your mailbox.)";

  const subject = addr(d.subject).slice(0, 300);
  const inReplyTo = headers["in-reply-to"] ?? "";
  const from = addr(d.from);
  const m = await matchInbound(sb, { subject, from, inReplyTo });
  const to = Array.isArray(d.to) ? (d.to as unknown[]).map(addr).join(", ") : addr(d.to);
  const { error } = await storeInbound(sb, {
    from_addr: from, to_addr: to, cc_addr: Array.isArray(d.cc) ? (d.cc as unknown[]).map(addr).join(", ") : null,
    subject, body: text, message_id: addr(d.message_id) || null, provider_id: emailId,
  }, m);
  if (error) return NextResponse.json({ error: "Could not store" }, { status: 500 });
  return NextResponse.json({ ok: true, matched: m.found });
}
