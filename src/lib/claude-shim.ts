/**
 * Bridges the desk engine (public/desk/desk.js) to Supabase.
 * The engine talks to a small document API (collection/doc/onSnapshot/set/update/delete).
 * Every call below runs as the signed-in user, so Postgres row-level security decides what each person sees and writes.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export type Me = { id: string; name: string; role: "officer" | "head" | "cao" | "admin"; email: string };
type Doc = Record<string, any>;
type Row = Record<string, any>;

const POLL_MS = 30000;
const isEditor = (me: Me) => me.role === "head" || me.role === "cao" || me.role === "admin";

function rowToDoc(coll: string, row: Row): Doc {
  if (coll === "officers") {
    return {
      ...(row.doc || {}),
      name: row.name,
      role: row.role,
      active: row.active !== false,
      title: row.title ?? row.doc?.title,
      email: row.email ?? row.doc?.email,
      ...(row.is_sample ? { sample: true } : {}),
    };
  }
  return { ...(row.doc || {}) };
}

const SELECT: Record<string, string> = {
  app_settings: "id,doc",
  renewals: "id,doc",
  decisions: "renewal_id,doc",
  officers: "id,name,role,title,email,is_sample,active,doc",
};
const KEY: Record<string, string> = { renewals: "id", decisions: "renewal_id", officers: "id", app_settings: "id" };

export function installClaudeShim(sb: SupabaseClient, me: Me) {
  const cache: Record<string, Map<string, Doc>> = { renewals: new Map(), decisions: new Map(), officers: new Map(), app_settings: new Map() };
  const w = window as any;

  const PAGE = 1000;
  const store: Record<string, { rows: Map<string, Doc>; seen: string; subs: Set<() => void>; started: boolean; ready: boolean }> = {};

  // Pull rows in pages. After the first load only rows changed since the last pull are fetched,
  // so cost stays proportional to the changes, not to the size of the table.
  async function pull(coll: string, full: boolean) {
    const st = store[coll];
    let from = 0;
    for (;;) {
      let q = sb.from(coll).select(SELECT[coll] + ",updated_at");
      if (!full && st.seen) q = q.gt("updated_at", st.seen);
      const { data, error } = await q.order("updated_at", { ascending: true }).order(KEY[coll], { ascending: true }).range(from, from + PAGE - 1);
      if (error) throw Object.assign(new Error(error.message), { code: error.code || "db_error" });
      const rows = (data || []) as unknown as Row[];
      rows.forEach((r) => {
        st.rows.set(String(r[KEY[coll]]), rowToDoc(coll, r));
        if (r.updated_at && String(r.updated_at) > st.seen) st.seen = String(r.updated_at);
      });
      if (rows.length < PAGE) break;
      from += PAGE;
    }
    cache[coll] = st.rows;
  }

  // Remove rows that were deleted or became invisible (cheap: ids only)
  async function prune(coll: string) {
    const st = store[coll];
    const ids = new Set<string>();
    for (let from = 0; ; from += 5000) {
      const { data, error } = await sb.from(coll).select(KEY[coll]).order(KEY[coll]).range(from, from + 4999);
      if (error) return;
      (data as unknown as Row[]).forEach((r) => ids.add(String(r[KEY[coll]])));
      if ((data || []).length < 5000) break;
    }
    let changed = false;
    [...st.rows.keys()].forEach((k) => {
      if (!ids.has(k)) {
        st.rows.delete(k);
        changed = true;
      }
    });
    return changed;
  }

  function notify(coll: string) {
    store[coll].subs.forEach((f) => f());
  }

  function ensure(coll: string, errCb?: (e: any) => void) {
    if (store[coll]) return store[coll];
    const st = (store[coll] = { rows: cache[coll], seen: "", subs: new Set<() => void>(), started: true, ready: false } as { rows: Map<string, Doc>; seen: string; subs: Set<() => void>; started: boolean; ready: boolean });
    let busy = false;
    const sync = async (full: boolean) => {
      if (busy) return;
      busy = true;
      try {
        await pull(coll, full);
        st.ready = true;
        notify(coll);
      } catch (e) {
        errCb && errCb(e);
      } finally {
        busy = false;
      }
    };
    sync(true);
    // realtime: apply the changed row directly, no refetch
    sb.channel(`nmi-${coll}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: coll }, (p: any) => {
        if (p.eventType === "DELETE") {
          const k = p.old?.[KEY[coll]];
          if (k != null && st.rows.delete(String(k))) notify(coll);
        } else if (p.new) {
          const r = p.new as Row;
          st.rows.set(String(r[KEY[coll]]), rowToDoc(coll, r));
          if (r.updated_at && String(r.updated_at) > st.seen) st.seen = String(r.updated_at);
          notify(coll);
        }
      })
      .subscribe();
    // safety net: incremental pull each minute, reconcile deletions every 5 minutes
    let n = 0;
    setInterval(async () => {
      if (document.hidden) return;
      n++;
      if (n % 5 === 0 && (await prune(coll))) notify(coll);
      else await sync(false);
    }, 60000);
    return st;
  }

  function listen(table: string, run: () => void) {
    const st = ensure(table);
    st.subs.add(run);
    return () => st.subs.delete(run);
  }

  const fail = (error: { message: string; code?: string } | null) => {
    if (error) throw Object.assign(new Error(error.message), { code: error.code || "db_error" });
  };

  function collection(name: string) {
    return {
      onSnapshot(cb: (s: any) => void, errCb?: (e: any) => void) {
        const st = ensure(name, errCb);
        let t: ReturnType<typeof setTimeout> | undefined;
        const emit = () => {
          if (!st.ready) return;
          clearTimeout(t);
          t = setTimeout(() => cb({ docs: [...st.rows.entries()].map(([id, d]) => ({ id, data: () => d })) }), 60);
        };
        st.subs.add(emit);
        emit();
        return () => st.subs.delete(emit);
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
    cache.renewals.set(id, d); notify("renewals");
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
    cache.decisions.set(id, d); notify("decisions");
  }

  async function writeOfficer(id: string, d: Doc) {
    const { name, title, email, role, sample, active, ...rest } = d;
    const doc = { name, title, email, ...rest };
    if (cache.officers.has(id)) {
      const patch: Row = { name, title: title ?? null, email: email ?? null, doc, updated_at: new Date().toISOString() };
      if (me.role === "admin" && id !== me.id) {
        // only the system administrator changes roles and activation (the database enforces it too)
        if (role) patch.role = role;
        if (typeof active === "boolean") patch.active = active;
      }
      const { data: rows, error } = await sb.from("officers").update(patch).eq("id", id).select("id");
      fail(error);
      if (!rows?.length) throw Object.assign(new Error("You cannot change this profile."), { code: "denied" });
    } else {
      const { error } = await sb
        .from("officers")
        .insert({ id, name, role: role || "officer", title: title ?? null, email: email ?? null, doc, is_sample: !!sample, active: active !== false });
      fail(error);
    }
    cache.officers.set(id, d); notify("officers");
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
        const st = ensure("app_settings", errCb);
        const emit = () => {
          if (!st.ready) return;
          const d = st.rows.get(id);
          cb({ exists: !!d, data: () => d ?? null });
        };
        st.subs.add(emit);
        emit();
        return () => st.subs.delete(emit);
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
          const { data: gone, error } = await sb.from("renewals").delete().eq("id", id).select("id");
          fail(error);
          if (!gone?.length) throw Object.assign(new Error("You are not allowed to delete this renewal."), { code: "denied" });
          cache.renewals.delete(id); notify("renewals");
        } else if (coll === "decisions") {
          const { error } = await sb.from("decisions").delete().eq("renewal_id", id);
          fail(error);
          cache.decisions.delete(id); notify("decisions");
        } else if (coll === "officers") {
          const { error } = await sb.from("officers").delete().eq("id", id);
          fail(error);
          cache.officers.delete(id); notify("officers");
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
