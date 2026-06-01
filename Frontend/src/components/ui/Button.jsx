import React from "react";

export default function Button({ children, variant = "primary", className = "", ...props }) {
  const cls = variant === "primary" ? "btn-primary" : variant === "green" ? "btn-green" : "btn-ghost";
  return (
    <button className={`${cls} ${className}`} {...props}>
      {children}
    </button>
  );
}
