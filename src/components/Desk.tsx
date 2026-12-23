"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { installClaudeShim, type Me } from "@/lib/claude-shim";
import { DESK_HTML } from "./desk-markup";

export default function Desk({ me }: { me: Me }) {
  useEffect(() => {
    const w = window as any;
    if (w.__deskBooted) return;
    w.__deskBooted = true;
    w.__nmiUser = { email: me.email, role: me.role };
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/desk/desk.css?v=1";
    document.head.appendChild(link);
    // desk.js defines window.__nmi.derive on load, then boots and reads window.claude
    const s = document.createElement("script");
    s.src = "/desk/desk.js?v=1";
    s.onload = () => undefined;
    // install the data bridge before the engine runs
    w.__nmi = w.__nmi || {};
    installClaudeShim(createClient(), me);
    document.body.appendChild(s);
  }, [me]);

  return <div id="desk-root" dangerouslySetInnerHTML={{ __html: DESK_HTML }} />;
}
