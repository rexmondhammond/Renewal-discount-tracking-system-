import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { canSend, sendMail, useSmtp } from "@/lib/mail";
import { checkMailbox } from "@/lib/imap";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type R = { id: string; company: string; start_date: string; status: string; prepared_by: string; discount_pct: number | null };

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sb = createAdminClient();
  if (!sb || !canSend()) return NextResponse.json({ error: "Email is not set up" }, { status: 501 });

  const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  const today = new Date().toISOString().slice(0, 10);
  const in14 = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);

  const { data: officers } = await sb.from("officers").select("id,name,role,email,active").eq("active", true).not("email", "is", null);
  const byId = new Map((officers ?? []).map((o) => [o.id as string, o]));

  const { data: open } = await sb
    .from("renewals").select("id,company,start_date,status,prepared_by,discount_pct")
    .eq("is_sample", false).gte("start_date", today).lte("start_date", in14)
    .not("status", "in", "(approved,rejected)").limit(500);
  const { data: waiting } = await sb
    .from("renewals").select("id,company,start_date,status,prepared_by,discount_pct")
    .eq("is_sample", false).in("status", ["submitted", "escalated"]).limit(500);

  if (useSmtp()) await checkMailbox(sb).catch(() => null);
  let sent = 0;
  // De-duplicate per renewal, kind, recipient and day through reminder_log.
  async function fresh(rows: R[], kind: string, to: string) {
    const out: R[] = [];
    for (const r of rows) {
      const { error } = await sb!.from("reminder_log").insert({ renewal_id: r.id, kind, to_addr: to });
      if (!error) out.push(r);
    }
    return out;
  }


  // Officers: their renewals starting within 14 days that are not yet approved.
  const mine = new Map<string, R[]>();
  for (const r of (open ?? []) as R[]) mine.set(r.prepared_by, [...(mine.get(r.prepared_by) ?? []), r]);
  for (const [oid, rows] of mine) {
    const o = byId.get(oid);
    if (!o?.email) continue;
    const list = await fresh(rows, "due14", o.email);
    if (!list.length) continue;
    const text = `Hello ${o.name},\n\nThese renewals start within 14 days and are not yet approved:\n\n` +
      list.map((r) => `- ${r.company} (${r.id}) starts ${r.start_date}, status ${r.status}`).join("\n") +
      `\n\nOpen the desk: ${site || "your Vercel address"}`;
    const res = await sendMail({ to: [o.email], subject: `Renewals due soon: ${list.length}`, text });
    if (res.ok) sent++;
  }

  // Heads and the CAO: renewals waiting for a decision.
  const decisionMakers = (officers ?? []).filter((o) => o.role === "head" || o.role === "cao");
  for (const o of decisionMakers) {
    const rows = (waiting ?? []) as R[];
    if (!rows.length || !o.email) continue;
    const list = await fresh(rows, "pending", o.email);
    if (!list.length) continue;
    const text = `Hello ${o.name},\n\n${list.length} renewal discount${list.length > 1 ? "s are" : " is"} waiting for a decision:\n\n` +
      list.slice(0, 30).map((r) => `- ${r.company} (${r.id}), ${r.discount_pct ?? "?"}% discount, status ${r.status}`).join("\n") +
      `\n\nOpen the desk: ${site || "your Vercel address"}`;
    const res = await sendMail({ to: [o.email], subject: `Waiting for your decision: ${list.length}`, text });
    if (res.ok) sent++;
  }
  return NextResponse.json({ ok: true, sent });
}
