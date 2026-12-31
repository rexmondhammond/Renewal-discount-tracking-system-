export const EMAIL_RE = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

export function mailConfig() {
  return {
    key: process.env.RESEND_API_KEY || "",
    from: process.env.EMAIL_FROM || "",
    inbound: process.env.INBOUND_ADDRESS || "",
    secret: process.env.RESEND_WEBHOOK_SECRET || "",
    smtpUser: process.env.SMTP_USER || "",
    smtpPass: (process.env.SMTP_PASS || "").replace(/\s+/g, ""),
    smtpHost: process.env.SMTP_HOST || "smtp.gmail.com",
    smtpPort: Number(process.env.SMTP_PORT || 465),
    imapHost: process.env.IMAP_HOST || (process.env.SMTP_HOST ? process.env.SMTP_HOST.replace(/^smtp[-.]?/, "imap.") : "imap.gmail.com"),
    imapPort: Number(process.env.IMAP_PORT || 993),
  };
}

/** A personal or company mailbox (Gmail, Outlook, Yahoo...) used through its own mail server. */
export const useSmtp = () => {
  const c = mailConfig();
  return !!(c.smtpUser && c.smtpPass);
};
export const canSend = () => {
  const c = mailConfig();
  return useSmtp() || !!(c.key && c.from);
};
/** The address people reply to: the mailbox itself when using SMTP, otherwise the Resend inbound address. */
export const replyAddress = () => {
  const c = mailConfig();
  return useSmtp() ? c.smtpUser : c.inbound;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Branded HTML wrapper around a plain-text message. */
export function renderHtml(text: string, preheader = "") {
  const body = esc(text).replace(/\n/g, "<br>");
  return `<!doctype html><html><body style="margin:0;background:#EEF5EF;font-family:Arial,Helvetica,sans-serif;color:#10231A">
<span style="display:none;opacity:0">${esc(preheader)}</span>
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #D5E5D9">
<tr><td style="background:#0B6B3A;color:#fff;padding:16px 24px;font-size:16px;font-weight:700">Nationwide Medical Insurance <span style="font-weight:400;opacity:.85">· Renewal discount desk</span></td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.55">${body}</td></tr>
<tr><td style="padding:14px 24px;background:#F6FAF7;font-size:12px;color:#10231A">Reply to this email and your answer is filed against the renewal automatically.</td></tr>
</table></td></tr></table></body></html>`;
}

export type SendArgs = {
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
  inReplyTo?: string;
};

async function sendSmtp(a: SendArgs): Promise<{ ok: boolean; id?: string; error?: string }> {
  const c = mailConfig();
  const nodemailer = (await import("nodemailer")).default;
  const transport = nodemailer.createTransport({
    host: c.smtpHost,
    port: c.smtpPort,
    secure: c.smtpPort === 465,
    auth: { user: c.smtpUser, pass: c.smtpPass },
  });
  try {
    const info = await transport.sendMail({
      from: c.from || `Nationwide Medical Insurance <${c.smtpUser}>`,
      to: a.to,
      subject: a.subject,
      text: a.text,
      html: renderHtml(a.text, a.subject),
      replyTo: a.replyTo,
      inReplyTo: a.inReplyTo,
      references: a.inReplyTo,
    });
    return { ok: true, id: info.messageId };
  } catch {
    return { ok: false, error: "refused" };
  }
}

export async function sendMail(a: SendArgs): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (useSmtp()) return sendSmtp(a);
  const { key, from } = mailConfig();
  if (!key || !from) return { ok: false, error: "not_configured" };
  const headers: Record<string, string> = {};
  if (a.inReplyTo) {
    headers["In-Reply-To"] = a.inReplyTo;
    headers["References"] = a.inReplyTo;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: a.to,
      subject: a.subject,
      text: a.text,
      html: renderHtml(a.text, a.subject),
      reply_to: a.replyTo,
      headers,
    }),
  });
  if (!res.ok) return { ok: false, error: "refused" };
  const j = (await res.json().catch(() => ({}))) as { id?: string };
  return { ok: true, id: j.id };
}

/** Add the renewal tag [ID] to a subject so replies can be matched back. */
export function tagSubject(subject: string, renewalId?: string) {
  if (!renewalId) return subject;
  return subject.includes(`[${renewalId}]`) ? subject : `${subject} [${renewalId}]`;
}
