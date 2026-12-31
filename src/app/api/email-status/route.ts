import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { canSend, mailConfig, replyAddress, useSmtp } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const c = mailConfig();
  const svc = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
  const imap = useSmtp() && svc;
  return NextResponse.json({
    send: canSend(),
    imap,
    mode: useSmtp() ? "mailbox" : canSend() ? "resend" : null,
    receive: imap || !!(c.inbound && c.secret && svc && c.key),
    inbound: replyAddress() || null,
    reminders: !!(process.env.CRON_SECRET && svc && canSend()),
  });
}
