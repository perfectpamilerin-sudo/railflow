import React from "react";

export default function Toasts({ toasts = [], onRemove = () => {} }) {
  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} className="card" style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ flex: 1 }}>{t.message}</div>
          <button className="btn-ghost" onClick={() => onRemove(t.id)}>Dismiss</button>
        </div>
      ))}
    </div>
  );
}
