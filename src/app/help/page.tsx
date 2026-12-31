import "./help.css";
import guide from "@/lib/guide.json";

export const metadata = { title: "User guide · Nationwide Medical Insurance renewal desk" };

type Section = { id: string; t: string; p?: string[]; s?: string[] };

const bold = (t: string) => t.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));

export default function Help() {
  const roles = Object.entries(guide.roles) as [string, { title: string; intro: string; steps: string[] }][];
  const sections = guide.sections as Section[];
  return (
    <main className="hp">
      <div className="hp-in">
        <div className="hp-top">
          <img src="/brand/logo.png" alt="Nationwide Medical Insurance" />
          <a className="btn" href="/">Open the desk</a>
        </div>
        <h1>Renewal discount desk: user guide</h1>
        <p>How to use the desk, by role. Not sure of your role? Ask your system administrator. Problems signing in go to the administrator too.</p>
        <div className="hp-nav">
          {roles.map(([k, r]) => <a key={k} href={`#role-${k}`}>{r.title}</a>)}
          <a href="#guide">Full guide</a>
        </div>
        <h2>Quick start by role</h2>
        {roles.map(([k, r]) => (
          <div className="card" id={`role-${k}`} key={k}>
            <h3>{r.title}</h3>
            <p>{r.intro}</p>
            <ol>{r.steps.map((s, i) => <li key={i}>{bold(s)}</li>)}</ol>
          </div>
        ))}
        <h2 id="guide">Guide</h2>
        <div className="card">
          {sections.map((s) => (
            <details key={s.id}>
              <summary>{s.t}</summary>
              {s.s && <ol>{s.s.map((x, i) => <li key={i}>{bold(x)}</li>)}</ol>}
              {(s.p ?? []).map((x, i) => <p key={i}>{bold(x)}</p>)}
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}
