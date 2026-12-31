import type { SupabaseClient } from "@supabase/supabase-js";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { mailConfig } from "@/lib/mail";
import { matchInbound, storeInbound } from "@/lib/inbound";

/**
 * Looks through the last few days of the mailbox for replies that belong to a renewal or a message
 * sent from the desk. Everything else in the mailbox is left alone: not read, not stored, not marked.
 */
export async function checkMailbox(sb: SupabaseClient, days = 14): Promise<{ scanned: number; stored: number }> {
  const c = mailConfig();
  const client = new ImapFlow({
    host: c.imapHost, port: c.imapPort, secure: c.imapPort === 993,
    auth: { user: c.smtpUser, pass: c.smtpPass }, logger: false,
  });
  let scanned = 0, stored = 0;
  await client.connect();
  const lock = await client.getMailboxLock("INBOX");
  try {
    const since = new Date(Date.now() - days * 864e5);
    const uids = ((await client.search({ since }, { uid: true })) || []).slice(-200);
    const envs: { uid: number; id: string; subject: string; from: string; inReplyTo: string }[] = [];
    if (uids.length) {
      for await (const msg of client.fetch(uids, { uid: true, envelope: true }, { uid: true })) {
        const e = msg.envelope;
        if (!e) continue;
        const f = e.from?.[0];
        envs.push({
          uid: msg.uid, id: e.messageId || `uid-${msg.uid}`, subject: e.subject || "",
          from: f?.address ? (f.name ? `${f.name} <${f.address}>` : f.address) : "", inReplyTo: e.inReplyTo || "",
        });
      }
    }
    scanned = envs.length;
    const keys = envs.map((e) => `imap:${e.id}`);
    const seen = new Set<string>();
    if (keys.length) {
      const { data } = await sb.from("email_log").select("provider_id").in("provider_id", keys);
      (data ?? []).forEach((r) => seen.add(r.provider_id as string));
    }
    for (const e of envs) {
      if (seen.has(`imap:${e.id}`)) continue;
      if (e.from.toLowerCase().includes(c.smtpUser.toLowerCase())) continue; // our own sent copies
      const m = await matchInbound(sb, { subject: e.subject, from: e.from, inReplyTo: e.inReplyTo });
      if (!m.found) continue;
      const src = await client.fetchOne(String(e.uid), { source: true }, { uid: true });
      if (!src || !src.source) continue;
      const p = await simpleParser(src.source);
      const text = (p.text || (typeof p.html === "string" ? p.html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&") : "")).trim()
        || "(The message had no readable text.)";
      const toList = (p.to ? (Array.isArray(p.to) ? p.to : [p.to]) : []).map((a) => a.text).join(", ");
      const { error } = await storeInbound(sb, {
        from_addr: e.from, to_addr: toList || c.smtpUser, subject: e.subject, body: text,
        message_id: e.id.startsWith("uid-") ? null : e.id, provider_id: `imap:${e.id}`,
        created_at: (p.date ?? new Date()).toISOString(),
      }, m);
      if (!error) stored++;
    }
  } finally {
    lock.release();
    await client.logout().catch(() => {});
  }
  return { scanned, stored };
}
