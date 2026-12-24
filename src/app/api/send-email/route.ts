import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: officer } = await supabase.from("officers").select("id").eq("auth_uid", user.id).eq("active", true).maybeSingle();
  if (!officer) return NextResponse.json({ error: "No access" }, { status: 403 });

  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    return NextResponse.json({ error: "Email sending is not set up on this server. Use Copy instead." }, { status: 501 });
  }

  const body = (await request.json().catch(() => null)) as
    | { to?: string; subject?: string; text?: string; renewalId?: string; kind?: string }
    | null;
  const to = (body?.to ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!to.length || to.length > 5 || !to.every((a) => EMAIL.test(a))) {
    return NextResponse.json({ error: "Enter one to five valid email addresses." }, { status: 400 });
  }
  const subject = (body?.subject ?? "").slice(0, 200);
  const text = (body?.text ?? "").slice(0, 20000);
  if (!subject || !text) return NextResponse.json({ error: "Subject and message are required." }, { status: 400 });

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text, reply_to: user.email }),
  });
  if (!res.ok) {
    return NextResponse.json({ error: "The email service refused the message." }, { status: 502 });
  }

  if (body?.renewalId) {
    await supabase.from("email_log").insert({
      renewal_id: body.renewalId,
      kind: body.kind ?? null,
      to_addr: to.join(", "),
      subject,
      body: text,
      sent_by: officer.id,
    });
  }
  return NextResponse.json({ ok: true });
}
