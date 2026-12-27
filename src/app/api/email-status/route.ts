import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mailConfig } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const c = mailConfig();
  return NextResponse.json({
    send: !!(c.key && c.from),
    receive: !!(c.inbound && c.secret && process.env.SUPABASE_SERVICE_ROLE_KEY && c.key),
    inbound: c.inbound || null,
    reminders: !!(process.env.CRON_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY && c.key && c.from),
  });
}
