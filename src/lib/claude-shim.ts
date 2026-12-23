/**
 * Bridges the desk engine (public/desk/desk.js) to Supabase.
 * The engine talks to a small document API (collection/doc/onSnapshot/set/update/delete).
 * Every call below runs as the signed-in user, so Postgres row-level security decides what each person sees and writes.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export type Me = { id: string; name: string; role: "officer" | "head" | "cao"; email: string };
type Doc = Record<string, any>;
type Row = Record<string, any>;

const POLL_MS = 30000;
const isEditor = (me: Me) => me.role === "head" || me.role === "cao";

function rowToDoc(coll: string, row: Row): Doc {
  if (coll === "officers") {
    return {
      ...(row.doc || {}),
      name: row.name,
      role: row.role,
      title: row.title ?? row.doc?.title,
      email: row.email ?? row.doc?.email,
      ...(row.is_sample ? { sample: true } : {}),
    };
  }
  return { ...(row.doc || {}) };
}

const SELECT: Record<string, string> = {
  renewals: "id,doc",
  decisions: "renewal_id,doc",
  officers: "id,name,role,title,email,is_sample,doc",
};
const KEY: Record<string, string> = { renewals: "id", decisions: "renewal_id", officers: "id" };

export function installClaudeShim(sb: SupabaseClient, me: Me) {
  const cache: Record<string, Map<string, Doc>> = { renewals: new Map(), decisions: new Map(), officers: new Map() };
  const w = window as any;

  async function load(coll: string) {
    const { data, error } = await sb.from(coll).select(SELECT[coll]).limit(1000);
    if (error) throw Object.assign(new Error(error.message), { code: error.code || "db_error" });
    const m = new Map<string, Doc>();
    (data as unknown as Row[]).forEach((r) => m.set(String(r[KEY[coll]]), rowToDoc(coll, r)));
    cache[coll] = m;
    return m;
  }

  function listen(table: string, run: () => void) {
    let t: ReturnType<typeof setTimeout> | undefined;
    const kick = () => {
      clearTimeout(t);
      t = setTimeout(run, 250);
    };
    const ch = sb
      .channel(`nmi-${table}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table }, kick)
      .subscribe();
    const poll = setInterval(() => {
      if (!document.hidden) run();
    }, POLL_MS);
    return () => {
      clearTimeout(t);
      clearInterval(poll);
      sb.removeChannel(ch);
    };
  }

  const fail = (error: { message: string; code?: string } | null) => {
    if (error) throw Object.assign(new Error(error.message), { code: error.code || "db_error" });
  };

  function collection(name: string) {
    return {
      onSnapshot(cb: (s: any) => void, errCb?: (e: any) => void) {
        const run = () =>
          load(name)
            .then((m) =>
              cb({ docs: [...m.entries()].map(([id, d]) => ({ id, data: () => d })) }),
            )
            .catch((e) => errCb && errCb(e));
        run();
        return listen(name, run);
      },
    };
  }

  async function writeRenewal(id: string, data: Doc) {
    const { id: _drop, ...d } = data;
    const cols = w.__nmi.derive(id, { id, ...d });
    const exists = cache.renewals.has(id);
    if (exists) {
      const { data: rows, error } = await sb.from("renewals").update({ ...cols, doc: d }).eq("id", id).select("id");
      fail(error);
      if (!rows?.length) throw Object.assign(new Error("You do not have access to change this renewal."), { code: "denied" });
    } else {
      const { error } = await sb.from("renewals").insert({ id, ...cols, doc: d });
      fail(error);
    }
    cache.renewals.set(id, d);
  }

  async function writeDecision(id: string, d: Doc) {
    const row = {
      renewal_id: id,
      outcome: d.state,
      decided_by: d.by ?? null,
      role: d.role ?? null,
      note: d.note ?? null,
      for_rev: d.forRev ?? null,
      decided_at: d.at ?? new Date().toISOString(),
      doc: d,
      updated_at: d.at ?? new Date().toISOString(),
    };
    const { error } = await sb.from("decisions").upsert(row, { onConflict: "renewal_id" });
    fail(error);
    cache.decisions.set(id, d);
  }

  async function writeOfficer(id: string, d: Doc) {
    const { name, title, email, role, sample, ...rest } = d;
    const doc = { name, title, email, ...rest };
    if (cache.officers.has(id)) {
      const patch: Row = { name, title: title ?? null, email: email ?? null, doc, updated_at: new Date().toISOString() };
      if (isEditor(me) && role) patch.role = role; // only a Head or CAO may change roles (the database enforces it too)
      const { data: rows, error } = await sb.from("officers").update(patch).eq("id", id).select("id");
      fail(error);
      if (!rows?.length) throw Object.assign(new Error("You cannot change this profile."), { code: "denied" });
    } else {
      const { error } = await sb
        .from("officers")
        .insert({ id, name, role: role || "officer", title: title ?? null, email: email ?? null, doc, is_sample: !!sample });
      fail(error);
    }
    cache.officers.set(id, d);
  }

  async function writeSettings(d: Doc) {
    const { error } = await sb.from("app_settings").upsert({ id: "main", doc: d, updated_at: new Date().toISOString() });
    fail(error);
  }

  const split = (path: string) => {
    const i = path.indexOf("/");
    return [path.slice(0, i), path.slice(i + 1)] as const;
  };

  function doc(path: string) {
    const [coll, id] = split(path);
    return {
      onSnapshot(cb: (s: any) => void, errCb?: (e: any) => void) {
        const run = () =>
          Promise.resolve(sb.from("app_settings").select("doc").eq("id", id).maybeSingle())
            .then(({ data, error }) => {
              if (error) throw error;
              cb({ exists: !!data, data: () => data?.doc ?? null });
            })
            .catch((e) => errCb && errCb(e));
        run();
        return listen("app_settings", run);
      },
      async set(data: Doc) {
        if (coll === "renewals") return writeRenewal(id, data);
        if (coll === "decisions") return writeDecision(id, data);
        if (coll === "officers") return writeOfficer(id, data);
        if (coll === "settings") return writeSettings(data);
      },
      async update(fields: Doc) {
        const cur = cache[coll]?.get(id) ?? {};
        return this.set({ ...cur, ...fields });
      },
      async delete() {
        if (coll === "renewals") {
          // the database cascades to decisions and the email log
          const { error } = await sb.from("renewals").delete().eq("id", id);
          fail(error);
          cache.renewals.delete(id);
        } else if (coll === "decisions") {
          const { error } = await sb.from("decisions").delete().eq("renewal_id", id);
          fail(error);
          cache.decisions.delete(id);
        } else if (coll === "officers") {
          const { error } = await sb.from("officers").delete().eq("id", id);
          fail(error);
          cache.officers.delete(id);
        }
      },
    };
  }

  const apis: Record<string, any> = {
    db: { collection, doc },
    user: {
      me: async () => ({ id: me.id, name: me.name, canEdit: isEditor(me) }),
      can: async () => true,
    },
    downloads: {
      save: async ({ filename, data }: { filename: string; data: string }) => {
        const url = URL.createObjectURL(new Blob([data], { type: "text/plain;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      },
    },
  };

  w.__nmi = Object.assign(w.__nmi || {}, {
    sb,
    me,
    logEmail: (row: Row) => sb.from("email_log").insert(row),
  });
  w.claude = {
    use: (name: string) => (apis[name] ? Promise.resolve(apis[name]) : Promise.reject(Object.assign(new Error("n/a"), { code: "not_available" }))),
  };
}
