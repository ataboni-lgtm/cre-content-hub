"use client";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main
          style={{
            alignItems: "center",
            background: "#f8fafc",
            color: "#0f172a",
            display: "flex",
            fontFamily:
              'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            justifyContent: "center",
            minHeight: "100vh",
            padding: 24
          }}
        >
          <section
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              maxWidth: 560,
              padding: 24,
              width: "100%"
            }}
          >
            <h1 style={{ fontSize: 24, margin: 0 }}>CRE Content Hub could not load</h1>
            <p style={{ color: "#475569", lineHeight: 1.6 }}>
              A top-level runtime error stopped the app from rendering.
            </p>
            <pre
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: 6,
                overflowX: "auto",
                padding: 12,
                whiteSpace: "pre-wrap"
              }}
            >
              {error.message || "Unknown runtime error"}
            </pre>
            <button
              onClick={reset}
              style={{
                background: "#011440",
                border: 0,
                borderRadius: 6,
                color: "#fff",
                cursor: "pointer",
                fontWeight: 700,
                padding: "10px 14px"
              }}
            >
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
