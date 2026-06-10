"use client";

import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3000/api";

export default function DashboardPage() {
  const [health, setHealth] = useState<any>(null);
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function run() {
      setLoading(true);
      setError(null);
      try {
        const h = await fetch(`${API_BASE}/auth/health`).then((r) => r.json());
        if (!mounted) return;
        setHealth(h);

        const token = localStorage.getItem("aasra_access_token");
        if (!token) {
          setMe({ notice: "No access token found. Login first." });
          return;
        }

        const res = await fetch(`${API_BASE}/user-management/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => null);
        if (!mounted) return;
        if (!res.ok) {
          throw new Error(data?.message ?? `Request failed (${res.status})`);
        }
        setMe(data);
      } catch (e: any) {
        if (!mounted) return;
        setError(e?.message ?? "Unknown error");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <h1 style={{ margin: 0, fontSize: 24 }}>Dashboard</h1>
      <p style={{ color: "#a8b3d6", marginTop: 8 }}>
        Basic app health + authenticated call.
      </p>

      <div style={{ marginTop: 18 }} className="card">
        <div style={{ fontWeight: 800, marginBottom: 10 }}>Status</div>
        {loading ? <div className="msg">Loading...</div> : null}
        {error ? <div className="msg error">{error}</div> : null}

        <div style={{ marginTop: 10 }}>
          <div style={{ color: "#a8b3d6", fontSize: 14 }}>Auth health</div>
          <pre style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {health ? JSON.stringify(health, null, 2) : "-"}
          </pre>
        </div>

        <div style={{ marginTop: 14 }}>
          <div style={{ color: "#a8b3d6", fontSize: 14 }}>User management /me</div>
          <pre style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {me ? JSON.stringify(me, null, 2) : "-"}
          </pre>
        </div>
      </div>
    </div>
  );
}

