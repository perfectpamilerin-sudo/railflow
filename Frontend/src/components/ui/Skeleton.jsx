import React from "react";

export default function Skeleton({ width = "100%", height = 12, style = {} }) {
  const base = { background: "linear-gradient(90deg, var(--bg3) 25%, var(--bg4) 50%, var(--bg3) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.2s infinite", borderRadius: 6 };
  return <div style={{ width, height, ...base, ...style }} />;
}
