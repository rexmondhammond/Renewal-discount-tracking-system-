import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import "../login/login.css";

export const dynamic = "force-dynamic";

export default async function Pending() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: officer } = await supabase.rpc("claim_officer", { p_name: null });
  if (officer) redirect("/");
  return (
    <main className="lg-wrap">
      <section className="lg-card lg-one">
        <img className="lg-logo" src="/brand/logo.png" alt="Nationwide Medical Insurance" />
        <h1>Almost there</h1>
        <p>
          You are signed in as <b>{user.email}</b>, but this email has not been added to the actuarial team yet.
        </p>
        <p>
          Ask your Actuarial Head or the Chief Actuarial Officer to add you under <b>Team &amp; settings → Invite an officer</b>
          using this exact email. Then refresh this page.
        </p>
        <div className="lg-row">
          <a className="lg-btn pri" href="/">Check again</a>
          <form action="/auth/signout" method="post"><button className="lg-btn" type="submit">Sign out</button></form>
        </div>
      </section>
    </main>
  );
}
