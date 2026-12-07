"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="id">
      <body>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            background: "linear-gradient(135deg, #fef2f2 0%, #ffffff 50%, #fdf2f8 100%)",
          }}
        >
          <div style={{ maxWidth: "32rem", textAlign: "center" }}>
            {/* Icon */}
            <div
              style={{
                width: "6rem",
                height: "6rem",
                margin: "0 auto 2rem",
                borderRadius: "50%",
                backgroundColor: "#fee2e2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AlertTriangle
                style={{ width: "3rem", height: "3rem", color: "#ef4444" }}
              />
            </div>

            {/* Content */}
            <h1
              style={{
                fontSize: "1.875rem",
                fontWeight: "bold",
                color: "#111827",
                marginBottom: "1rem",
              }}
            >
              Kesalahan Kritis
            </h1>
            <p
              style={{
                fontSize: "1.125rem",
                color: "#4b5563",
                marginBottom: "2rem",
              }}
            >
              Terjadi kesalahan saat memuat aplikasi. Silakan muat ulang halaman.
            </p>

            {/* Button */}
            <button
              onClick={reset}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.75rem 1.5rem",
                backgroundColor: "#c77dba",
                color: "white",
                fontWeight: 600,
                borderRadius: "0.75rem",
                border: "none",
                cursor: "pointer",
                fontSize: "1rem",
              }}
            >
              <RefreshCw style={{ width: "1.25rem", height: "1.25rem" }} />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
