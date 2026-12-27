import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { EMAIL_RE, mailConfig, sendMail, tagSubject } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: officer } = await supabase.from("officers").select("id").eq("auth_uid", user.id).eq("active", true).maybeSingle();
  if (!officer) return NextResponse.json({ error: "No access" }, { status: 403 });

  const cfg = mailConfig();
  if (!cfg.key || !cfg.from) {
    return NextResponse.json({ error: "Email sending is not set up on this server. Use Copy instead." }, { status: 501 });
  }

  const body = (await request.json().catch(() => null)) as
    | { to?: string; subject?: string; text?: string; renewalId?: string; kind?: string; inReplyTo?: string }
    | null;
  const to = (body?.to ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!to.length || to.length > 5 || !to.every((a) => EMAIL_RE.test(a))) {
    return NextResponse.json({ error: "Enter one to five valid email addresses." }, { status: 400 });
  }
  const text = (body?.text ?? "").slice(0, 20000);
  if (!body?.subject || !text) return NextResponse.json({ error: "Subject and message are required." }, { status: 400 });

  // The renewal must be one this user can see (row-level security applies).
  let renewalId: string | undefined;
  if (body.renewalId) {
    const { data: r } = await supabase.from("renewals").select("id").eq("id", body.renewalId).maybeSingle();
    if (r) renewalId = r.id;
  }
  const subject = tagSubject(body.subject.slice(0, 200), renewalId);

  const sent = await sendMail({
    to,
    subject,
    text,
    replyTo: cfg.inbound || user.email || undefined,
    inReplyTo: body.inReplyTo?.slice(0, 300),
  });
  if (!sent.ok) return NextResponse.json({ error: "The email service refused the message." }, { status: 502 });

  await supabase.from("email_log").insert({
    renewal_id: renewalId ?? null,
    kind: body.kind ?? null,
    direction: "out",
    to_addr: to.join(", "),
    subject,
    body: text,
    sent_by: officer.id,
    provider_id: sent.id ?? null,
    read_at: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true });
}
