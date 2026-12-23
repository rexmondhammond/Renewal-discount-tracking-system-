import { Suspense } from "react";
import LoginForm from "./LoginForm";
import "./login.css";

export default function LoginPage() {
  return (
    <main className="lg-wrap">
      <section className="lg-card">
        <div className="lg-hero">
          <img className="lg-logo" src="/brand/logo.png" alt="Nationwide Medical Insurance" />
          <div>
            <h2>Renewal discount desk</h2>
            <p>
              One place for actuarial officers, the Actuarial Head and the Chief Actuarial Officer to build, justify and
              approve corporate renewal discounts.
            </p>
          </div>
          <ul className="lg-feat">
            <li><i>◎</i> Every discount shows who prepared, worked on and approved it</li>
            <li><i>▤</i> Multi-factor rationale with evidence and points</li>
            <li><i>✓</i> Approval route to the Head and the CAO</li>
            <li><i>⚿</i> Row-level access: officers see only their own renewals</li>
          </ul>
        </div>
        <Suspense fallback={<div className="lg-form" />}>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}
