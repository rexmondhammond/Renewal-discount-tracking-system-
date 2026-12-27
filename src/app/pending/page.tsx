import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import "../login/login.css";

export const dynamic = "force-dynamic";

export default async function Pending({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: officer } = await supabase.rpc("claim_officer", { p_name: null });
  const inactive = officer && officer.active === false;
  if (officer && !inactive) redirect("/");
  return (
    <main className="lg-wrap">
      <section className="lg-card lg-one">
        <img className="lg-logo" src="/brand/logo.png" alt="Nationwide Medical Insurance" />
        {inactive || reason === "inactive" ? (
          <>
            <h1>Your account is inactive</h1>
            <p>
              <b>{user.email}</b> has been deactivated. Ask the system administrator to reactivate your access.
            </p>
          </>
        ) : (
          <>
            <h1>Almost there</h1>
            <p>
              You are signed in as <b>{user.email}</b>, but this email has not been added to the team yet.
            </p>
            <p>
              Ask the system administrator to add you under <b>Team &amp; settings → Invite a user</b> using this exact
              email. Then refresh this page.
            </p>
          </>
        )}
        <p>Need help? Read the <a href="/help">user guide</a>.</p>
        <div className="lg-row">
          <a className="lg-btn pri" href="/">Check again</a>
          <form action="/auth/signout" method="post"><button className="lg-btn" type="submit">Sign out</button></form>
        </div>
      </section>
    </main>
  );
}
