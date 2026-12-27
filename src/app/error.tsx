"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#F3F8F4", padding: 24 }}>
      <div style={{ background: "#fff", border: "1px solid #DCE6DF", borderRadius: 16, padding: 28, maxWidth: 420, textAlign: "center", color: "#0A0F0C" }}>
        <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>Something went wrong</h1>
        <p style={{ margin: "0 0 18px" }}>The desk hit a problem loading. Your saved data is safe. Try again.</p>
        <button onClick={reset} style={{ background: "#0A7A3D", color: "#fff", border: 0, borderRadius: 10, padding: "10px 18px", fontWeight: 700, cursor: "pointer" }}>Try again</button>
      </div>
    </main>
  );
}
