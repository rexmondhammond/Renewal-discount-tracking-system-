import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { useSmtp } from "@/lib/mail";
import { checkMailbox } from "@/lib/imap";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

let last = 0;
let running: Promise<{ scanned: number; stored: number }> | null = null;

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { data: officer } = await supabase.from("officers").select("id").eq("auth_uid", user.id).eq("active", true).maybeSingle();
  if (!officer) return NextResponse.json({ error: "No access" }, { status: 403 });

  const sb = createAdminClient();
  if (!useSmtp() || !sb) return NextResponse.json({ error: "Mailbox checking is not set up" }, { status: 501 });

  if (running) return NextResponse.json({ ok: true, ...(await running) });
  if (Date.now() - last < 20000) return NextResponse.json({ ok: true, scanned: 0, stored: 0, throttled: true });
  last = Date.now();
  running = checkMailbox(sb).finally(() => { running = null; });
  try {
    return NextResponse.json({ ok: true, ...(await running) });
  } catch {
    return NextResponse.json({ error: "Could not read the mailbox. Check the mail settings." }, { status: 502 });
  }
}
