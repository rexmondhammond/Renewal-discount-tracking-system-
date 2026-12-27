"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "in" | "up" | "link";

export default function LoginForm() {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: "err" | "ok"; s: string } | null>(
    params.get("error") === "link" ? { t: "err", s: "That sign-in link has expired. Request a new one." } : null,
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback`;
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.assign("/");
        return;
      }
      if (mode === "up") {
        if (password.length < 8) throw new Error("Use a password of at least 8 characters.");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo, data: { full_name: name.trim() } },
        });
        if (error) throw error;
        if (data.session) {
          window.location.assign("/");
          return;
        }
        setMsg({ t: "ok", s: "Check your inbox and confirm your email, then sign in." });
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
        if (error) throw error;
        setMsg({ t: "ok", s: "Sign-in link sent. Open it on this device." });
      }
    } catch (err) {
      setMsg({ t: "err", s: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="lg-form" onSubmit={submit}>
      <div>
        <h1>{mode === "up" ? "Create your account" : "Welcome back"}</h1>
        <p className="lg-sub">
          {mode === "up"
            ? "Use your work email. Your Actuarial Head must add you to the team before you can see renewals."
            : "Sign in with your work email."}
        </p>
      </div>
      <div className="lg-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "in"} onClick={() => setMode("in")}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "up"} onClick={() => setMode("up")}>Create account</button>
        <button type="button" role="tab" aria-selected={mode === "link"} onClick={() => setMode("link")}>Email link</button>
      </div>
      {mode === "up" && (
        <label className="lg-f">Full name
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={60} />
        </label>
      )}
      <label className="lg-f">Work email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
      </label>
      {mode !== "link" && (
        <label className="lg-f">Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "up" ? 8 : 1}
            autoComplete={mode === "up" ? "new-password" : "current-password"} />
        </label>
      )}
      <div className={`lg-msg ${msg?.t ?? ""}`} role="status">{msg?.s}</div>
      <button className="lg-btn pri" disabled={busy} type="submit">
        {busy ? "Please wait…" : mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Email me a sign-in link"}
      </button>
      {mode === "in" && (
        <button type="button" className="lg-link" onClick={() => setMode("link")}>Forgot your password? Get a sign-in link</button>
      )}
      <p className="lg-foot">Access is by invitation. Nobody can read renewals without being added to the team.</p>
      <p className="lg-foot">Need help? Read the <a href="/help">user guide</a> or ask your system administrator.</p>
    </form>
  );
}
