import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { useAppState } from "../context/AppState";

function TransferSkeleton() {
  return (
    <div className="card" style={{ height: 72 }}>
      <div className="skeleton" style={{ height: 12, width: "50%", marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 12, width: "30%" }} />
    </div>
  );
}

export default function Transfers() {
  const { state, loadTransfers } = useAppState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        await loadTransfers();
      } catch (e) {
        console.error(e);
        if (mounted) setError(e.message || "Failed to load transfers");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [loadTransfers]);

  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Transfers</h2>

      {loading && (
        <div style={{ display: "grid", gap: 8 }}>
          <TransferSkeleton />
          <TransferSkeleton />
          <TransferSkeleton />
        </div>
      )}

      {!loading && error && (
        <div className="card">Error: {String(error)}</div>
      )}

      {!loading && !error && (
        <div style={{ display: "grid", gap: 8 }}>
          {(state.transfers || []).length === 0 ? (
            <div className="card">No transfers yet.</div>
          ) : (
            (state.transfers || []).map(t => (
              <Link key={t.id || t.reference} to={`/transfers/${t.id || t.reference}`} style={{ textDecoration: "none" }}>
                <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{t.to || t.recipient || t.counterparty}</div>
                    <div style={{ fontSize: 13, color: "var(--text2)" }}>{t.status} · {t.date || t.createdAt}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 800 }}>{t.amount} {t.currency}</div>
                    <div style={{ fontSize: 12, color: "var(--text2)" }}>{t.fee ? `fee ${t.fee}` : null}</div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
