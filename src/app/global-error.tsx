"use client";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fafaf5", color: "#14532d", fontFamily: "system-ui" }}>
        <main style={{ minHeight: "100dvh", display: "grid", placeContent: "center", textAlign: "center", paddingInline: 24 }}>
          <h1>KrishiHaat couldn’t load</h1>
          <p role="alert">Please try again in a moment.</p>
          <button onClick={() => retry()} style={{ cursor: "pointer", background: "#14532d", color: "white", border: 0, padding: 14, borderRadius: 28 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
