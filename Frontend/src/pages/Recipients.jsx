import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useAppState } from "../context/AppState";

function RecipientSkeleton() {
  return (
    <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 72 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 8 }} />
        <div style={{ width: 240 }}>
          <div className="skeleton" style={{ height: 12, width: "60%", marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 12, width: "40%" }} />
        </div>
      </div>
      <div className="skeleton" style={{ width: 80, height: 28, borderRadius: 8 }} />
    </div>
  );
}

export default function Recipients() {
  const { state, loadRecipients, addRecipient } = useAppState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: "", country: "", bank: "", account: "" });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        await loadRecipients();
      } catch (e) {
        console.error(e);
        if (mounted) setError(e.message || "Failed to load recipients");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [loadRecipients]);

  const create = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createRecipient(form);
      const created = res?.recipient || res?.data || res;
      addRecipient(created);
      setForm({ name: "", country: "", bank: "", account: "" });
    } catch (err) {
      alert("Failed to create recipient: " + (err.message || err));
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Recipients</h2>

      <div className="card" style={{ marginBottom: 12 }}>
        <form onSubmit={create} style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: 8 }}>
            <div>
              <label>Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
            </div>
            <div>
              <label>Country</label>
              <input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} placeholder="Country" />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <label>Bank / Provider</label>
              <input value={form.bank} onChange={e => setForm({ ...form, bank: e.target.value })} placeholder="Bank or provider" />
            </div>
            <div>
              <label>Account</label>
              <input value={form.account} onChange={e => setForm({ ...form, account: e.target.value })} placeholder="Account / Wallet ID" />
            </div>
          </div>

          <div style={{ marginTop: 8 }}>
            <button className="btn-primary" type="submit">Add recipient</button>
          </div>
        </form>
      </div>

      {loading && (
        <div style={{ display: "grid", gap: 8 }}>
          <RecipientSkeleton />
          <RecipientSkeleton />
        </div>
      )}

      {!loading && error && (
        <div className="card">Error: {String(error)}</div>
      )}

      {!loading && !error && (
        <div style={{ display: "grid", gap: 8 }}>
          {(state.recipients || []).length === 0 ? (
            <div className="card">No saved recipients yet.</div>
          ) : (
            (state.recipients || []).map(r => (
              <div key={r.id || r.account} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{r.name}</div>
                  <div style={{ fontSize: 13, color: "var(--text2)" }}>{r.bank} · {r.country}</div>
                </div>
                <div>
                  <button className="btn-ghost">Use</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
