import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client.js";

export default function TransferDetail() {
  const { id } = useParams();
  const [transfer, setTransfer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.transfers();
        const arr = Array.isArray(data) ? data : data?.transfers || [];
        const found = arr.find(t => String(t.id) === String(id) || String(t.reference) === String(id));
        if (mounted) setTransfer(found || null);
      } catch (e) {
        console.error(e);
        if (mounted) setError(e.message || "Failed to load transfer");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  if (loading) return <div className="card">Loading transfer…</div>;
  if (error) return <div className="card">Error: {String(error)}</div>;
  if (!transfer) return <div className="card">Transfer not found. <div style={{ marginTop: 8 }}><Link to="/transfers" className="btn-ghost">Back</Link></div></div>;

  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Transfer {transfer.reference || transfer.id}</h2>
      <div className="card">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <div style={{ fontSize: 13, color: "var(--text2)" }}>Recipient</div>
            <div style={{ fontWeight: 800 }}>{transfer.to || transfer.recipient || transfer.counterparty}</div>
            <div style={{ marginTop: 8 }}>{transfer.bank || transfer.provider}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, color: "var(--text2)" }}>Amount</div>
            <div style={{ fontWeight: 800 }}>{transfer.amount} {transfer.currency}</div>
            <div style={{ marginTop: 8, color: "var(--text2)" }}>Fee: {transfer.fee || 0}</div>
          </div>
        </div>

        <div className="divider" />

        <div style={{ display: "grid", gap: 8 }}>
          <div><strong>Status:</strong> {transfer.status}</div>
          <div><strong>Date:</strong> {transfer.date || transfer.createdAt}</div>
          <div><strong>Route:</strong> {transfer.route || transfer.method}</div>
          <div><strong>Reference:</strong> {transfer.reference || transfer.id}</div>
        </div>

        <div style={{ marginTop: 12 }}>
          <Link to="/transfers" className="btn-ghost">Back</Link>
        </div>
      </div>
    </div>
  );
}
