"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#fbf9f5", color: "#1a211f", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ fontWeight: 400 }}>Something went wrong</h1>
          <p>Please refresh the page or try again in a moment.</p>
          <button type="button" onClick={reset} style={{ marginTop: 16, padding: "12px 24px", borderRadius: 999, border: 0, background: "#1a211f", color: "#fbf9f5", cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
