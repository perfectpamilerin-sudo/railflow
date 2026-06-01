import { useEffect, useState } from "react";
import { useAppState } from "../context/AppState";

function SkeletonCard() {
  return (
    <div className="card" style={{ height: 80, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 56, height: 56 }} className="skeleton" />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 12, width: "40%", marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 20, width: "70%" }} />
      </div>
    </div>
  );
}

export default function Wallets() {
  const { state, loadWallets } = useAppState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        await loadWallets();
      } catch (e) {
        console.error("wallets fetch", e);
        if (mounted) setError(e.message || "Failed to load wallets");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [loadWallets]);

  const wallets = state.wallets || [];
  const totalBalance = wallets.reduce((s, w) => s + (Number(w.balance) || 0), 0);

  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Wallets</h2>

      {loading && (
        <div style={{ display: "grid", gap: 12 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {!loading && error && (
        <div className="card">Error loading wallets: {String(error)}</div>
      )}

      {!loading && !error && (
        <>
          <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 13, color: "var(--text2)" }}>Total balance</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{totalBalance.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
            </div>
            <div>
              <button className="btn-primary">Fund Wallet</button>
            </div>
          </div>

          {wallets.length === 0 ? (
            <div className="card">No wallets found.</div>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {wallets.map(w => (
                <div key={w.id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 14, color: "var(--text2)" }}>{w.name || w.currency}</div>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>{w.balance} {w.currency}</div>
                  </div>
                  <div>
                    <button className="btn-ghost">View</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
