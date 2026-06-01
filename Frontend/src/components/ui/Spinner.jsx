import React from "react";

export default function Spinner({ size = 20 }) {
  const style = { width: size, height: size, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.08)", borderTopColor: "var(--accent)", animation: "spin 1s linear infinite" };
  return <div style={style} />;
}
