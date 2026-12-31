import type { SupabaseClient } from "@supabase/supabase-js";

export type Match = { found: boolean; renewalId: string | null; owner: string | null; thread: string | null };

/** The bare address from "Name <a@b.com>" or "a@b.com". */
export const bareAddress = (s: string) => ((s.match(/<([^>]+)>/)?.[1] ?? s).trim().toLowerCase());

/**
 * Work out which renewal or colleague an incoming email belongs to.
 * 1. a [RENEWAL-ID] tag in the subject, 2. a [T-xxxxxx] message tag, 3. the message it replies to,
 * 4. the sender being the saved client contact of a renewal.
 */
export async function matchInbound(
  sb: SupabaseClient,
  m: { subject: string; from: string; inReplyTo?: string },
): Promise<Match> {
  const out: Match = { found: false, renewalId: null, owner: null, thread: null };
  const tags = [...m.subject.matchAll(/\[([^\]\s]{2,60})\]/g)].map((x) => x[1]);
  if (tags.length) {
    const { data } = await sb.from("renewals").select("id").in("id", tags).limit(1);
    if (data?.[0]) { out.renewalId = data[0].id; out.found = true; }
  }
  if (!out.found && tags.length) {
    const { data } = await sb.from("email_log").select("renewal_id,sent_by,thread").in("thread", tags).eq("direction", "out").limit(1);
    if (data?.[0]) {
      out.renewalId = data[0].renewal_id ?? null;
      out.owner = data[0].sent_by ?? null;
      out.thread = data[0].thread ?? null;
      out.found = true;
    }
  }
  if (!out.found && m.inReplyTo) {
    const { data } = await sb.from("email_log").select("renewal_id,sent_by").eq("message_id", m.inReplyTo).limit(1);
    if (data?.[0]) {
      out.renewalId = data[0].renewal_id ?? null;
      out.owner = data[0].sent_by ?? null;
      out.found = true;
    }
  }
  const bare = bareAddress(m.from);
  if (!out.found && bare) {
    const { data } = await sb.from("renewals").select("id").filter("doc->>ce", "eq", bare).order("start_date", { ascending: false }).limit(1);
    if (data?.[0]) { out.renewalId = data[0].id; out.found = true; }
  }
  return out;
}

export type InboundRow = {
  from_addr: string; to_addr: string; cc_addr?: string | null; subject: string; body: string;
  message_id?: string | null; provider_id: string; created_at?: string;
};

export async function storeInbound(sb: SupabaseClient, row: InboundRow, m: Match) {
  return sb.from("email_log").upsert(
    {
      renewal_id: m.renewalId, direction: "in", kind: "reply",
      from_addr: row.from_addr.slice(0, 300), to_addr: row.to_addr.slice(0, 500), cc_addr: row.cc_addr ?? null,
      subject: row.subject.slice(0, 300), body: row.body.slice(0, 50000),
      message_id: row.message_id ?? null, provider_id: row.provider_id,
      owner_officer: m.owner, thread: m.thread,
      ...(row.created_at ? { created_at: row.created_at } : {}),
    },
    { onConflict: "provider_id", ignoreDuplicates: true },
  );
}
