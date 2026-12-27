import { createClient } from "@supabase/supabase-js";

// Server-only client with the service-role key. It bypasses row-level security,
// so use it only in webhook and cron routes, never in code sent to the browser.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
