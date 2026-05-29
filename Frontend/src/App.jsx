import { useState, useEffect, useRef, useCallback } from "react";
import { api } from "./api/client.js";

// ─── MOCK DATA ───────────────────────────────────────────────────────────────
const MOCK_RECIPIENTS = [
  { id: 1, name: "Amara Okonkwo", country: "Nigeria", flag: "🇳🇬", bank: "GTBank", account: "****4521", avatar: "AO", color: "#10b981" },
  { id: 2, name: "Wei Zhang", country: "China", flag: "🇨🇳", bank: "WeChat Pay", account: "****8833", avatar: "WZ", color: "#3b82f6" },
  { id: 3, name: "Priya Sharma", country: "India", flag: "🇮🇳", bank: "HDFC Bank", account: "****2210", avatar: "PS", color: "#8b5cf6" },
  { id: 4, name: "Carlos Mendez", country: "Mexico", flag: "🇲🇽", bank: "BBVA Mexico", account: "****6647", avatar: "CM", color: "#f59e0b" },
  { id: 5, name: "Fatima Al-Rashid", country: "UAE", flag: "🇦🇪", bank: "Emirates NBD", account: "****9901", avatar: "FA", color: "#ef4444" },
];

const MOCK_TRANSACTIONS = [
  { id: "TX001", to: "Amara Okonkwo", flag: "🇳🇬", amount: 500, currency: "USD", received: "₦825,000", status: "completed", date: "2025-01-15", fee: 2.10, route: "Morph" },
  { id: "TX002", to: "Wei Zhang", flag: "🇨🇳", amount: 1200, currency: "USD", received: "¥8,712", status: "completed", date: "2025-01-14", fee: 3.60, route: "Morph" },
  { id: "TX003", to: "Priya Sharma", flag: "🇮🇳", amount: 300, currency: "USD", received: "₹25,110", status: "pending", date: "2025-01-13", fee: 0.90, route: "Morph" },
  { id: "TX004", to: "Carlos Mendez", flag: "🇲🇽", amount: 800, currency: "USD", received: "MX$13,920", status: "processing", date: "2025-01-12", fee: 2.40, route: "Swift" },
  { id: "TX005", to: "Fatima Al-Rashid", flag: "🇦🇪", amount: 2500, currency: "USD", received: "AED 9,175", status: "completed", date: "2025-01-11", fee: 5.00, route: "Morph" },
  { id: "TX006", to: "Amara Okonkwo", flag: "🇳🇬", amount: 750, currency: "USD", received: "₦1,237,500", status: "completed", date: "2025-01-10", fee: 2.25, route: "Morph" },
];

const ROUTES = [
  { id: "morph", name: "Morph Stablecoin", time: "~2 min", fee: 0.3, savings: 89, badge: "FASTEST", color: "#10b981", desc: "USDC → Morph → Local Partner" },
  { id: "stellar", name: "Stellar Network", time: "~8 min", fee: 0.8, savings: 76, badge: "CHEAPEST", color: "#3b82f6", desc: "USDC → Stellar → Recipient" },
  { id: "swift", name: "SWIFT + Wise", time: "~2 days", fee: 4.2, savings: 0, badge: "TRADITIONAL", color: "#6b7280", desc: "Bank Wire → SWIFT → Bank" },
];

const COUNTRIES = [
  { code: "US", name: "United States", flag: "🇺🇸", currency: "USD" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬", currency: "NGN" },
  { code: "IN", name: "India", flag: "🇮🇳", currency: "INR" },
  { code: "CN", name: "China", flag: "🇨🇳", currency: "CNY" },
  { code: "MX", name: "Mexico", flag: "🇲🇽", currency: "MXN" },
  { code: "AE", name: "UAE", flag: "🇦🇪", currency: "AED" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", currency: "GBP" },
  { code: "PH", name: "Philippines", flag: "🇵🇭", currency: "PHP" },
  { code: "BR", name: "Brazil", flag: "🇧🇷", currency: "BRL" },
  { code: "KE", name: "Kenya", flag: "🇰🇪", currency: "KES" },
];

const FX_RATES = {
  NGN: 1650, INR: 83.7, CNY: 7.26, MXN: 17.4, AED: 3.67, GBP: 0.79, PHP: 56.2, BRL: 4.97, KES: 130
};

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg0: #050508;
    --bg1: #0d0d12;
    --bg2: #12121a;
    --bg3: #1a1a24;
    --bg4: #22222e;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.12);
    --text1: #f0f0f8;
    --text2: #9999b0;
    --text3: #55556a;
    --accent: #7c6af5;
    --accent2: #9d8ff7;
    --green: #10d98f;
    --green2: #0db87a;
    --amber: #f5a623;
    --red: #ff4d6a;
    --blue: #3d9bff;
    --font: 'DM Sans', sans-serif;
    --font-head: 'Space Grotesk', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;
    --r-sm: 8px;
    --r-md: 12px;
    --r-lg: 16px;
    --r-xl: 20px;
    --r-2xl: 24px;
  }

  body { background: var(--bg0); color: var(--text1); font-family: var(--font); overflow-x: hidden; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg1); }
  ::-webkit-scrollbar-thumb { background: var(--bg4); border-radius: 2px; }

  .glass {
    background: rgba(255,255,255,0.03);
    backdrop-filter: blur(20px);
    border: 1px solid var(--border);
  }

  .glass-hover:hover {
    background: rgba(255,255,255,0.05);
    border-color: var(--border2);
  }

  .card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: var(--r-xl);
    padding: 24px;
  }

  .btn-primary {
    background: linear-gradient(135deg, var(--accent), #9d8ff7);
    color: white;
    border: none;
    border-radius: var(--r-md);
    padding: 12px 24px;
    font-family: var(--font);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.01em;
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(124,106,245,0.35); }
  .btn-primary:active { transform: translateY(0); }

  .btn-ghost {
    background: transparent;
    color: var(--text2);
    border: 1px solid var(--border2);
    border-radius: var(--r-md);
    padding: 10px 20px;
    font-family: var(--font);
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-ghost:hover { background: var(--bg3); color: var(--text1); border-color: var(--border2); }

  .btn-green {
    background: linear-gradient(135deg, var(--green), var(--green2));
    color: #001a0e;
    border: none;
    border-radius: var(--r-md);
    padding: 12px 24px;
    font-family: var(--font);
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-green:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(16,217,143,0.3); }

  input, select, textarea {
    background: var(--bg3);
    border: 1px solid var(--border2);
    border-radius: var(--r-md);
    color: var(--text1);
    font-family: var(--font);
    font-size: 15px;
    padding: 12px 16px;
    width: 100%;
    outline: none;
    transition: border-color 0.2s;
    appearance: none;
  }
  input:focus, select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(124,106,245,0.15); }
  input::placeholder { color: var(--text3); }
  select option { background: var(--bg2); }

  label { font-size: 13px; font-weight: 500; color: var(--text2); margin-bottom: 6px; display: block; letter-spacing: 0.03em; text-transform: uppercase; }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    font-family: var(--font-mono);
    text-transform: uppercase;
  }

  .badge-green { background: rgba(16,217,143,0.12); color: var(--green); border: 1px solid rgba(16,217,143,0.2); }
  .badge-amber { background: rgba(245,166,35,0.12); color: var(--amber); border: 1px solid rgba(245,166,35,0.2); }
  .badge-red { background: rgba(255,77,106,0.12); color: var(--red); border: 1px solid rgba(255,77,106,0.2); }
  .badge-blue { background: rgba(61,155,255,0.12); color: var(--blue); border: 1px solid rgba(61,155,255,0.2); }
  .badge-purple { background: rgba(124,106,245,0.12); color: var(--accent2); border: 1px solid rgba(124,106,245,0.2); }
  .badge-gray { background: rgba(255,255,255,0.06); color: var(--text2); border: 1px solid var(--border); }

  .sidebar-link {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border-radius: var(--r-md);
    color: var(--text2);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
    text-decoration: none;
  }
  .sidebar-link:hover { background: var(--bg3); color: var(--text1); }
  .sidebar-link.active { background: rgba(124,106,245,0.15); color: var(--accent2); border: 1px solid rgba(124,106,245,0.2); }

  .stat-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: var(--r-xl);
    padding: 22px;
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s, transform 0.2s;
  }
  .stat-card:hover { border-color: var(--border2); transform: translateY(-2px); }

  .table-row:hover { background: rgba(255,255,255,0.03); }

  @keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  @keyframes countUp { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
  @keyframes progress { from { width: 0; } to { width: var(--w); } }
  @keyframes orb { 0%, 100% { transform: scale(1) translate(0,0); } 33% { transform: scale(1.1) translate(20px,-20px); } 66% { transform: scale(0.95) translate(-15px,10px); } }
  @keyframes glow { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }
  @keyframes pathDraw { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }
  @keyframes bounce { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
  @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }

  .fade-in { animation: fadeIn 0.4s ease forwards; }
  .slide-in { animation: slideIn 0.35s ease forwards; }

  .skeleton {
    background: linear-gradient(90deg, var(--bg3) 25%, var(--bg4) 50%, var(--bg3) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: var(--r-sm);
  }

  .progress-bar {
    height: 4px;
    background: var(--bg4);
    border-radius: 2px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    border-radius: 2px;
    animation: progress 1s ease forwards;
  }

  .divider { height: 1px; background: var(--border); margin: 20px 0; }

  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
    animation: orb 8s ease-in-out infinite;
  }

  .ticker-wrapper { overflow: hidden; white-space: nowrap; }
  .ticker-inner { display: inline-flex; animation: ticker 20s linear infinite; }
`;

// ─── ICONS (inline SVG) ────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    home: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
    send: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22,2 15,22 11,13 2,9"/></svg>,
    wallet: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12a2 2 0 000 4h4v-4z"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
    activity: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/></svg>,
    brain: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M9.5 2A2.5 2.5 0 017 4.5v1A2.5 2.5 0 014.5 8H4a2 2 0 000 4h.5A2.5 2.5 0 017 14.5v1A2.5 2.5 0 009.5 18 2.5 2.5 0 0012 15.5v-7A2.5 2.5 0 009.5 2zM14.5 2A2.5 2.5 0 0117 4.5v1A2.5 2.5 0 0119.5 8H20a2 2 0 010 4h-.5A2.5 2.5 0 0117 14.5v1A2.5 2.5 0 0114.5 18 2.5 2.5 0 0112 15.5v-7A2.5 2.5 0 0114.5 2z"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>,
    arrow: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    eye: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    eyeOff: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><polyline points="3,6 5,6 21,6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trending: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/><polyline points="17,6 23,6 23,12"/></svg>,
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    globe: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>,
    copy: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>,
    refresh: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><polyline points="23,4 23,10 17,10"/><polyline points="1,20 1,14 7,14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>,
    cpu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="15" x2="23" y2="15"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="15" x2="4" y2="15"/></svg>,
    lock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    upload: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
    map: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><polygon points="1,6 1,22 8,18 16,22 23,18 23,2 16,6 8,2 1,6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
    menu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    chevronDown: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><polyline points="6,9 12,15 18,9"/></svg>,
    external: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15,3 21,3 21,9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>,
    info: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12" y2="16"/></svg>,
    coin: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v12M15.5 9a3.5 3.5 0 00-7 0c0 1.93 1.57 3.5 3.5 3.5 1.93 0 3.5 1.57 3.5 3.5a3.5 3.5 0 01-7 0"/></svg>,
  };
  return icons[name] || null;
};

// ─── ANIMATED COUNTER ─────────────────────────────────────────────────────────
const AnimCounter = ({ target, prefix = "", suffix = "", decimals = 0 }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(timer); }
      else setVal(start);
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{prefix}{val.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}{suffix}</span>;
};

// ─── TOAST SYSTEM ─────────────────────────────────────────────────────────────
const ToastContext = ({ toasts, removeToast }) => (
  <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
    {toasts.map(t => (
      <div key={t.id} className="fade-in" style={{
        background: t.type === "success" ? "rgba(16,217,143,0.12)" : t.type === "error" ? "rgba(255,77,106,0.12)" : "rgba(124,106,245,0.12)",
        border: `1px solid ${t.type === "success" ? "rgba(16,217,143,0.3)" : t.type === "error" ? "rgba(255,77,106,0.3)" : "rgba(124,106,245,0.3)"}`,
        borderRadius: "var(--r-lg)", padding: "12px 16px", maxWidth: 320, display: "flex", alignItems: "center", gap: 10,
        backdropFilter: "blur(20px)"
      }}>
        <span style={{ color: t.type === "success" ? "var(--green)" : t.type === "error" ? "var(--red)" : "var(--accent2)" }}>
          <Icon name={t.type === "success" ? "check" : t.type === "error" ? "x" : "info"} size={16} color="currentColor" />
        </span>
        <span style={{ fontSize: 14, color: "var(--text1)", flex: 1 }}>{t.message}</span>
        <button onClick={() => removeToast(t.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text3)" }}>
          <Icon name="x" size={14} color="var(--text3)" />
        </button>
      </div>
    ))}
  </div>
);

// ─── MINI SPARKLINE ───────────────────────────────────────────────────────────
const Sparkline = ({ data, color = "#7c6af5", width = 120, height = 40 }) => {
  if (!data?.length) return null;
  const max = Math.max(...data), min = Math.min(...data);
  const denom = Math.max(data.length - 1, 1);
  const pts = data.map((v, i) => {
    const x = (i / denom) * width;
    const y = height - ((v - min) / (max - min || 1)) * height;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ─── MINI BAR CHART ───────────────────────────────────────────────────────────
const MiniBar = ({ data, color = "#7c6af5" }) => {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 40 }}>
      {data.map((v, i) => (
        <div key={i} style={{
          flex: 1, borderRadius: "3px 3px 0 0",
          background: i === data.length - 1 ? color : `${color}55`,
          height: `${(v / max) * 100}%`,
          transition: "height 0.5s ease"
        }} />
      ))}
    </div>
  );
};

// ─── ROUTE VISUALIZATION ──────────────────────────────────────────────────────
const RouteViz = () => (
  <svg viewBox="0 0 400 120" style={{ width: "100%", height: 120 }}>
    {/* Nodes */}
    {[[40, 60, "YOU", "#7c6af5"], [160, 30, "USDC", "#10d98f"], [160, 90, "USDC", "#10d98f"], [280, 60, "MORPH", "#f5a623"], [360, 60, "RECVR", "#3d9bff"]].map(([x, y, label, c], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={22} fill={`${c}20`} stroke={c} strokeWidth="1.5" />
        <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="middle" fill={c} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">{label}</text>
      </g>
    ))}
    {/* Paths */}
    <line x1="62" y1="55" x2="138" y2="35" stroke="#7c6af5" strokeWidth="1.5" strokeDasharray="4,2" opacity="0.6" />
    <line x1="62" y1="65" x2="138" y2="87" stroke="#7c6af5" strokeWidth="1.5" strokeDasharray="4,2" opacity="0.3" />
    <path d="M 182 30 Q 230 20 258 55" stroke="#10d98f" strokeWidth="2" fill="none" strokeDasharray="800" strokeDashoffset="800" style={{ animation: "pathDraw 2s ease forwards 0.5s" }} />
    <line x1="182" y1="90" x2="258" y2="65" stroke="#10d98f" strokeWidth="1" fill="none" strokeDasharray="3,2" opacity="0.4" />
    <line x1="302" y1="60" x2="338" y2="60" stroke="#f5a623" strokeWidth="2" />
    <text x="200" y="10" textAnchor="middle" fill="#10d98f" fontSize="9" fontFamily="JetBrains Mono, monospace" opacity="0.8">FASTEST · 2 min · 0.3% fee</text>
    <text x="200" y="115" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="JetBrains Mono, monospace">3 routes analyzed · Morph selected</text>
  </svg>
);

// ─── PROGRESS STEP ────────────────────────────────────────────────────────────
const StepIndicator = ({ steps, current }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 32 }}>
    {steps.map((s, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
            background: i < current ? "var(--green)" : i === current ? "var(--accent)" : "var(--bg3)",
            border: `2px solid ${i < current ? "var(--green)" : i === current ? "var(--accent)" : "var(--border2)"}`,
            fontSize: 13, fontWeight: 700, color: i < current ? "#001a0e" : i === current ? "white" : "var(--text3)",
            transition: "all 0.3s"
          }}>
            {i < current ? <Icon name="check" size={14} color="#001a0e" /> : i + 1}
          </div>
          <span style={{ fontSize: 11, color: i === current ? "var(--text1)" : "var(--text3)", whiteSpace: "nowrap", fontWeight: i === current ? 600 : 400 }}>{s}</span>
        </div>
        {i < steps.length - 1 && (
          <div style={{ width: 60, height: 2, background: i < current ? "var(--green)" : "var(--bg4)", margin: "0 8px", marginBottom: 20, transition: "background 0.3s" }} />
        )}
      </div>
    ))}
  </div>
);

// ─── AVATAR ───────────────────────────────────────────────────────────────────
const Avatar = ({ initials, color, size = 36 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%", display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: size * 0.35, fontWeight: 700,
    background: `${color}20`, color, border: `1.5px solid ${color}40`,
    flexShrink: 0
  }}>{initials}</div>
);

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
const LandingPage = ({ onNavigate }) => {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [count1, setCount1] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setCount1(true), 300);
    return () => clearTimeout(t);
  }, []);

  const testimonials = [
    { text: "RailFlow cut my transfer fees by 87%. I send money home to Lagos every month — this is a game-changer.", name: "Amara Okonkwo", role: "Software Engineer, San Francisco", avatar: "AO", color: "#10b981" },
    { text: "The AI routing is incredible. It always finds the cheapest, fastest path. I've saved over $400 this year.", name: "Priya Sharma", role: "Product Manager, London", avatar: "PS", color: "#8b5cf6" },
    { text: "Finally, a remittance platform that treats stablecoins as a first-class feature. Morph settlement is near-instant.", name: "Wei Zhang", role: "Blockchain Developer, Singapore", avatar: "WZ", color: "#3b82f6" },
  ];

  const features = [
    { icon: "cpu", title: "AI Routing Engine", desc: "Our ML model analyzes 50+ corridors in real-time to find the optimal path for every transfer.", color: "#7c6af5" },
    { icon: "coin", title: "Stablecoin Settlement", desc: "USDC/USDT settle on Morph's L2 in ~2 minutes with sub-cent transaction costs.", color: "#10d98f" },
    { icon: "shield", title: "Transparent Fees", desc: "No hidden charges. See exactly what you pay before you send. Zero spread. Zero surprises.", color: "#3d9bff" },
    { icon: "activity", title: "Instant Tracking", desc: "Real-time blockchain confirmation and live status updates across the entire transfer lifecycle.", color: "#f5a623" },
  ];

  const steps = [
    { n: "01", title: "Enter Amount & Destination", desc: "Pick the corridor and enter the amount you want to send in any currency." },
    { n: "02", title: "AI Selects Optimal Route", desc: "Our engine compares banks, stablecoin rails, and mobile money networks in real-time." },
    { n: "03", title: "Convert to Stablecoin", desc: "Your funds convert to USDC and settle on Morph in under 2 minutes." },
    { n: "04", title: "Local Delivery", desc: "Our partner network delivers to bank accounts, mobile wallets, or cash pickup globally." },
  ];

  return (
    <div style={{ minHeight: "100vh", overflowX: "hidden" }}>
      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 32px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(5,5,8,0.8)", backdropFilter: "blur(20px)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, var(--accent), var(--green))", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="zap" size={16} color="white" />
          </div>
          <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 18, letterSpacing: "-0.02em" }}>RailFlow</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-ghost" onClick={() => onNavigate("login")} style={{ padding: "8px 18px", fontSize: 13 }}>Sign In</button>
          <button className="btn-primary" onClick={() => onNavigate("signup")} style={{ padding: "8px 18px", fontSize: 13 }}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 64, overflow: "hidden" }}>
        {/* Ambient orbs */}
        <div className="orb" style={{ width: 500, height: 500, background: "rgba(124,106,245,0.12)", top: -100, left: -100 }} />
        <div className="orb" style={{ width: 400, height: 400, background: "rgba(16,217,143,0.08)", top: 200, right: -50, animationDelay: "3s" }} />
        <div className="orb" style={{ width: 300, height: 300, background: "rgba(61,155,255,0.08)", bottom: 0, left: "40%", animationDelay: "6s" }} />

        {/* Grid pattern */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)", backgroundSize: "60px 60px", opacity: 0.4 }} />

        <div style={{ maxWidth: 800, textAlign: "center", padding: "0 32px", position: "relative", zIndex: 1 }} className="fade-in">
          <div className="badge badge-purple" style={{ marginBottom: 24, fontSize: 11 }}>
            ✦ Powered by Morph L2 · Stablecoin Settlement
          </div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: "clamp(48px, 8vw, 88px)", fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.04em", marginBottom: 24 }}>
            Route Money
            <br />
            <span style={{ background: "linear-gradient(135deg, var(--accent), var(--green), var(--blue))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Smarter.</span>
          </h1>
          <p style={{ fontSize: 18, color: "var(--text2)", lineHeight: 1.7, maxWidth: 560, margin: "0 auto 40px", fontWeight: 400 }}>
            AI-powered cross-border remittances using stablecoin settlement on Morph. Cut fees by up to 90%, settle in 2 minutes, track every step on-chain.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-primary" onClick={() => onNavigate("signup")} style={{ padding: "14px 32px", fontSize: 15 }}>
              Start Sending →
            </button>
            <button className="btn-ghost" onClick={() => onNavigate("dashboard")} style={{ padding: "14px 32px", fontSize: 15 }}>
              View Live Demo
            </button>
          </div>

          {/* Route viz preview */}
          <div style={{ margin: "60px auto 0", maxWidth: 500, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)", borderRadius: "var(--r-xl)", padding: "24px" }}>
            <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "var(--font-mono)" }}>AI Route Optimization · Live</div>
            <RouteViz />
          </div>
        </div>
      </div>

      {/* STATS */}
      <div style={{ background: "var(--bg1)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "60px 32px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 40, textAlign: "center" }}>
          {[
            { label: "Total Volume Processed", val: 2.4, suffix: "B+", prefix: "$", dec: 1 },
            { label: "Fee Savings Generated", val: 18.7, suffix: "M+", prefix: "$", dec: 1 },
            { label: "Countries Supported", val: 82, suffix: "+", prefix: "", dec: 0 },
            { label: "Avg. Delivery Time", val: 2.1, suffix: " min", prefix: "", dec: 1 },
          ].map((s, i) => (
            <div key={i} className="fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
              <div style={{ fontFamily: "var(--font-head)", fontSize: 44, fontWeight: 700, letterSpacing: "-0.04em", background: "linear-gradient(135deg, var(--text1), var(--text2))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {count1 && <AnimCounter target={s.val} prefix={s.prefix} suffix={s.suffix} decimals={s.dec} />}
              </div>
              <div style={{ fontSize: 13, color: "var(--text3)", marginTop: 6, fontWeight: 500, letterSpacing: "0.03em" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TICKER */}
      <div style={{ padding: "16px 0", overflow: "hidden", borderBottom: "1px solid var(--border)", background: "var(--bg1)" }}>
        <div className="ticker-wrapper">
          <div className="ticker-inner">
            {[...Array(2)].map((_, ri) => (
              <span key={ri} style={{ display: "inline-flex", gap: 40, padding: "0 20px" }}>
                {[
                  ["USD → NGN", "1,650.00", "+0.2%", "#10d98f"],
                  ["USD → INR", "83.72", "+0.1%", "#10d98f"],
                  ["USD → CNY", "7.26", "-0.08%", "#ff4d6a"],
                  ["USD → MXN", "17.40", "+0.3%", "#10d98f"],
                  ["USD → AED", "3.67", "0.0%", "#f5a623"],
                  ["USD → GBP", "0.79", "-0.1%", "#ff4d6a"],
                  ["USD → PHP", "56.20", "+0.2%", "#10d98f"],
                  ["USD → BRL", "4.97", "+0.4%", "#10d98f"],
                ].map(([pair, rate, chg, c], i) => (
                  <span key={i} style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text2)", whiteSpace: "nowrap" }}>
                    <span style={{ color: "var(--text3)" }}>{pair}</span>
                    <span style={{ color: "var(--text1)", fontWeight: 600 }}>{rate}</span>
                    <span style={{ color: c }}>{chg}</span>
                    <span style={{ color: "var(--border2)", margin: "0 8px" }}>|</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "100px 32px" }}>
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div className="badge badge-gray" style={{ marginBottom: 16 }}>Platform Features</div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em" }}>Built for the stablecoin era</h2>
          <p style={{ color: "var(--text2)", marginTop: 12, fontSize: 16, maxWidth: 500, margin: "12px auto 0" }}>Four pillars that make RailFlow the most efficient remittance infrastructure on the planet.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          {features.map((f, i) => (
            <div key={i} className="card" style={{ transition: "all 0.3s", cursor: "default", animationDelay: `${i * 0.1}s` }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = f.color + "40"; e.currentTarget.style.transform = "translateY(-4px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "none"; }}>
              <div style={{ width: 48, height: 48, borderRadius: "var(--r-md)", background: `${f.color}15`, border: `1px solid ${f.color}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                <Icon name={f.icon} size={22} color={f.color} />
              </div>
              <h3 style={{ fontFamily: "var(--font-head)", fontSize: 18, fontWeight: 600, marginBottom: 10, letterSpacing: "-0.02em" }}>{f.title}</h3>
              <p style={{ color: "var(--text2)", fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ background: "var(--bg1)", borderTop: "1px solid var(--border)", padding: "100px 32px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <div className="badge badge-green" style={{ marginBottom: 16 }}>How It Works</div>
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em" }}>Send money in 4 steps</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 24 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ position: "relative" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 40, fontWeight: 700, color: "var(--border2)", lineHeight: 1, marginBottom: 16 }}>{s.n}</div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{s.title}</h3>
                <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>{s.desc}</p>
                {i < steps.length - 1 && (
                  <div style={{ position: "absolute", top: 28, right: -12, color: "var(--text3)", display: "none" }}>→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "100px 32px" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 36, fontWeight: 700, letterSpacing: "-0.03em" }}>Loved by senders worldwide</h2>
        </div>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r-2xl)", padding: 40, minHeight: 200 }}>
          <div className="fade-in" key={activeTestimonial}>
            <p style={{ fontSize: 18, lineHeight: 1.7, color: "var(--text1)", marginBottom: 28, fontStyle: "italic" }}>
              "{testimonials[activeTestimonial].text}"
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Avatar initials={testimonials[activeTestimonial].avatar} color={testimonials[activeTestimonial].color} size={44} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{testimonials[activeTestimonial].name}</div>
                <div style={{ fontSize: 13, color: "var(--text2)" }}>{testimonials[activeTestimonial].role}</div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 32 }}>
            {testimonials.map((_, i) => (
              <button key={i} onClick={() => setActiveTestimonial(i)}
                style={{ width: i === activeTestimonial ? 24 : 8, height: 8, borderRadius: 4, border: "none", cursor: "pointer", background: i === activeTestimonial ? "var(--accent)" : "var(--bg4)", transition: "all 0.3s" }} />
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer style={{ background: "var(--bg1)", borderTop: "1px solid var(--border)", padding: "60px 32px 40px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, var(--accent), var(--green))", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="zap" size={16} color="white" />
                </div>
                <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 18 }}>RailFlow</span>
              </div>
              <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.6, maxWidth: 240 }}>AI-powered remittances for the stablecoin era. Built on Morph L2.</p>
            </div>
            {[
              ["Product", ["Dashboard", "Send Money", "Wallet", "Smart Routing"]],
              ["Company", ["About", "Blog", "Careers", "Press"]],
              ["Legal", ["Terms", "Privacy", "Licenses", "Contact"]],
            ].map(([title, links]) => (
              <div key={title}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text3)", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.08em" }}>{title}</div>
                {links.map(l => <div key={l} style={{ fontSize: 14, color: "var(--text2)", marginBottom: 10, cursor: "pointer" }} onMouseEnter={e => { e.currentTarget.style.color = "var(--text1)"; }} onMouseLeave={e => { e.currentTarget.style.color = "var(--text2)"; }}>{l}</div>)}
              </div>
            ))}
          </div>
          <div className="divider" />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, color: "var(--text3)" }}>© 2025 RailFlow, Inc. All rights reserved.</span>
            <span style={{ fontSize: 12, color: "var(--text3)", fontFamily: "var(--font-mono)" }}>Built on Morph · Powered by USDC</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
const AuthPage = ({ mode, onNavigate, addToast }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(false);
  const [name, setName] = useState("");

  const handleSubmit = async () => {
    if (!email || !password || (mode === "signup" && !name)) { addToast("Please fill in all fields", "error"); return; }
    setLoading(true);
    try {
      if (mode === "login") {
        await api.login({ email, password });
      } else {
        await api.signup({
          fullName: name,
          email,
          password,
          phone: "+10000000000",
          country: "US",
        });
      }

      addToast(mode === "login" ? "Welcome back!" : "Account created successfully!", "success");
      onNavigate("dashboard");
    } catch (error) {
      addToast(error.message || "Authentication failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleWallet = async () => {
    setWalletLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    setWalletLoading(false);
    addToast("MetaMask connected · 0x1a2b...3c4d", "success");
    onNavigate("dashboard");
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, position: "relative", overflow: "hidden" }}>
      <div className="orb" style={{ width: 500, height: 500, background: "rgba(124,106,245,0.1)", top: -200, left: -100 }} />
      <div className="orb" style={{ width: 400, height: 400, background: "rgba(16,217,143,0.06)", bottom: -100, right: -100, animationDelay: "4s" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)", backgroundSize: "50px 50px", opacity: 0.3 }} />

      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }} className="fade-in">
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg, var(--accent), var(--green))", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="zap" size={20} color="white" />
            </div>
            <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 22, letterSpacing: "-0.02em" }}>RailFlow</span>
          </div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em", marginTop: 24 }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 8 }}>
            {mode === "login" ? "Sign in to your RailFlow account" : "Start sending smarter in minutes"}
          </p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {/* Wallet connect */}
          <button onClick={handleWallet} disabled={walletLoading} style={{
            width: "100%", background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: "var(--r-md)",
            padding: "13px 20px", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            cursor: "pointer", marginBottom: 24, color: "var(--text1)", fontFamily: "var(--font)", fontSize: 14, fontWeight: 500,
            transition: "all 0.2s"
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border2)"}
          >
            {walletLoading
              ? <div style={{ width: 18, height: 18, border: "2px solid var(--text3)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              : <span style={{ fontSize: 18 }}>🦊</span>
            }
            {walletLoading ? "Connecting wallet..." : "Connect MetaMask"}
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <div className="divider" style={{ flex: 1, margin: 0 }} />
            <span style={{ fontSize: 12, color: "var(--text3)", whiteSpace: "nowrap" }}>or continue with email</span>
            <div className="divider" style={{ flex: 1, margin: 0 }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {mode === "signup" && (
              <div>
                <label>Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Amara Okonkwo" />
              </div>
            )}
            <div>
              <label>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <label>Password</label>
              <div style={{ position: "relative" }}>
                <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ paddingRight: 48 }} />
                <button onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text3)" }}>
                  <Icon name={showPass ? "eyeOff" : "eye"} size={16} color="var(--text3)" />
                </button>
              </div>
            </div>
          </div>

          {mode === "login" && (
            <div style={{ textAlign: "right", marginTop: 8 }}>
              <span style={{ fontSize: 13, color: "var(--accent2)", cursor: "pointer" }}>Forgot password?</span>
            </div>
          )}

          <button className="btn-primary" onClick={handleSubmit} disabled={loading}
            style={{ width: "100%", marginTop: 24, padding: "14px", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {loading
              ? <><div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Processing...</>
              : <>{mode === "login" ? "Sign In" : "Create Account"} <Icon name="arrow" size={16} color="white" /></>
            }
          </button>

          <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--text2)" }}>
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <span style={{ color: "var(--accent2)", cursor: "pointer", fontWeight: 600 }}
              onClick={() => onNavigate(mode === "login" ? "signup" : "login")}>
              {mode === "login" ? "Sign Up" : "Sign In"}
            </span>
          </p>
        </div>

        <div style={{ textAlign: "center", marginTop: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Icon name="shield" size={14} color="var(--text3)" />
          <span style={{ fontSize: 12, color: "var(--text3)" }}>256-bit encryption · SOC2 Type II · GDPR compliant</span>
        </div>
      </div>
    </div>
  );
};

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
const Sidebar = ({ activePage, onNavigate, collapsed, setCollapsed }) => {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "home" },
    { id: "send", label: "Send Money", icon: "send" },
    { id: "track", label: "Track Transfer", icon: "activity" },
    { id: "wallet", label: "Wallet", icon: "wallet" },
    { id: "recipients", label: "Recipients", icon: "users" },
    { id: "routing", label: "Smart Routing", icon: "brain" },
    { id: "settings", label: "Settings", icon: "settings" },
  ];
  return (
    <div style={{
      width: collapsed ? 64 : 224, background: "var(--bg1)", borderRight: "1px solid var(--border)",
      height: "100vh", position: "fixed", left: 0, top: 0, zIndex: 50,
      display: "flex", flexDirection: "column", transition: "width 0.25s ease", overflow: "hidden"
    }}>
      <div style={{ padding: collapsed ? "18px 16px" : "18px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid var(--border)" }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, var(--accent), var(--green))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon name="zap" size={15} color="white" />
        </div>
        {!collapsed && <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 17, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>RailFlow</span>}
      </div>
      <div style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        {navItems.map(item => (
          <div key={item.id} className={`sidebar-link ${activePage === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
            style={{ marginBottom: 2, justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? "10px" : "10px 14px" }}
            title={collapsed ? item.label : ""}>
            <Icon name={item.icon} size={18} color="currentColor" />
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>}
          </div>
        ))}
      </div>
      <div style={{ padding: "12px 10px", borderTop: "1px solid var(--border)" }}>
        <button onClick={() => setCollapsed(!collapsed)} className="sidebar-link" style={{ width: "100%", justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? "10px" : "10px 14px" }}>
          <Icon name="menu" size={18} color="currentColor" />
          {!collapsed && <span style={{ whiteSpace: "nowrap", fontSize: 13 }}>Collapse</span>}
        </button>
        <div className="sidebar-link" onClick={() => onNavigate("landing")} style={{ marginTop: 4, justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? "10px" : "10px 14px" }}>
          <Icon name="external" size={16} color="currentColor" />
          {!collapsed && <span style={{ whiteSpace: "nowrap", fontSize: 13 }}>Back to Landing</span>}
        </div>
      </div>
    </div>
  );
};

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
const Topbar = ({ sidebarW, addToast, onNavigate, notifCount }) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifs = [
    { msg: "Transfer to Amara confirmed", time: "2m ago", type: "success" },
    { msg: "New rate: USD/NGN improved by 0.3%", time: "15m ago", type: "info" },
    { msg: "KYC verification approved", time: "1h ago", type: "success" },
  ];
  return (
    <div style={{
      position: "fixed", top: 0, left: sidebarW, right: 0, height: 60, background: "rgba(13,13,18,0.9)",
      backdropFilter: "blur(20px)", borderBottom: "1px solid var(--border)", zIndex: 40,
      display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", transition: "left 0.25s"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--bg3)", borderRadius: "var(--r-md)", padding: "7px 14px", border: "1px solid var(--border)" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 12, color: "var(--green)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>Morph L2 · Live</span>
        </div>
        <div style={{ fontSize: 12, color: "var(--text3)", fontFamily: "var(--font-mono)" }}>Block #1,842,291</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Wallet balance */}
        <div style={{ background: "rgba(16,217,143,0.08)", border: "1px solid rgba(16,217,143,0.2)", borderRadius: "var(--r-md)", padding: "6px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name="coin" size={14} color="var(--green)" />
          <span style={{ fontSize: 13, color: "var(--green)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>$4,825.50 USDC</span>
        </div>
        {/* Notifications */}
        <div style={{ position: "relative" }}>
          <button onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }} style={{ background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: "var(--r-md)", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative" }}>
            <Icon name="bell" size={16} color="var(--text2)" />
            <div style={{ position: "absolute", top: 6, right: 6, width: 7, height: 7, background: "var(--accent)", borderRadius: "50%", border: "1.5px solid var(--bg1)" }} />
          </button>
          {notifOpen && (
            <div style={{ position: "absolute", top: 44, right: 0, width: 300, background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: "var(--r-lg)", overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.5)", zIndex: 100 }} className="fade-in">
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", fontSize: 13, fontWeight: 600 }}>Notifications</div>
              {notifs.map((n, i) => (
                <div key={i} style={{ padding: "12px 16px", borderBottom: i < notifs.length - 1 ? "1px solid var(--border)" : "none", display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", transition: "background 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                  onMouseLeave={e => e.currentTarget.style.background = ""}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: n.type === "success" ? "var(--green)" : "var(--accent)", marginTop: 6, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 13, color: "var(--text1)" }}>{n.msg}</div>
                    <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 3 }}>{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Profile */}
        <div style={{ position: "relative" }}>
          <button onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: "var(--r-md)", padding: "6px 12px", cursor: "pointer" }}>
            <Avatar initials="JD" color="var(--accent)" size={26} />
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text1)" }}>James D.</span>
            <Icon name="chevronDown" size={14} color="var(--text3)" />
          </button>
          {profileOpen && (
            <div style={{ position: "absolute", top: 44, right: 0, width: 200, background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: "var(--r-lg)", overflow: "hidden", zIndex: 100 }} className="fade-in">
              {["Profile", "Settings", "API Keys", "Billing"].map((item, i) => (
                <div key={i} style={{ padding: "11px 16px", fontSize: 14, color: "var(--text2)", cursor: "pointer", borderBottom: i < 3 ? "1px solid var(--border)" : "none" }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                  onMouseLeave={e => e.currentTarget.style.background = ""}
                  onClick={() => { setProfileOpen(false); if (item === "Settings") onNavigate("settings"); }}>
                  {item}
                </div>
              ))}
              <div style={{ padding: "11px 16px", fontSize: 14, color: "var(--red)", cursor: "pointer" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,77,106,0.08)"}
                onMouseLeave={e => e.currentTarget.style.background = ""}
                onClick={() => { addToast("Signed out successfully", "info"); onNavigate("landing"); }}>
                Sign Out
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = ({ onNavigate, addToast }) => {
  const stats = [
    { label: "Total Sent", value: "$24,830", change: "+12.4%", up: true, sparkData: [30, 45, 38, 55, 48, 62, 70, 65, 80, 92, 88, 100] },
    { label: "Total Saved", value: "$1,847", change: "+8.1%", up: true, sparkData: [20, 28, 35, 30, 42, 38, 50, 55, 60, 58, 70, 75] },
    { label: "Active Transfers", value: "3", change: "2 pending", up: null, sparkData: [1, 2, 1, 3, 2, 4, 3, 2, 3, 4, 3, 3] },
    { label: "USDC Balance", value: "$4,825", change: "Morph L2", up: null, sparkData: [80, 75, 90, 85, 92, 88, 95, 100, 97, 102, 98, 110] },
  ];

  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setIsLoading(false), 1200); return () => clearTimeout(t); }, []);

  if (isLoading) return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 100, borderRadius: "var(--r-xl)" }} />)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div className="skeleton" style={{ height: 300, borderRadius: "var(--r-xl)" }} />
        <div className="skeleton" style={{ height: 300, borderRadius: "var(--r-xl)" }} />
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-head)", fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Good morning, James 👋</h1>
        <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>Here's your remittance overview for today — January 15, 2025.</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <span style={{ fontSize: 12, color: "var(--text2)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</span>
              {s.up !== null && <span style={{ fontSize: 11, color: s.up ? "var(--green)" : "var(--amber)" }} className="badge badge-green">{s.change}</span>}
            </div>
            <div style={{ fontSize: 28, fontFamily: "var(--font-head)", fontWeight: 700, letterSpacing: "-0.03em" }}>{s.value}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 16 }}>
              {s.up === null && <span style={{ fontSize: 12, color: "var(--text3)" }}>{s.change}</span>}
              {s.up !== null && <span style={{ fontSize: 12, color: "var(--text3)" }}>vs last month</span>}
              <Sparkline data={s.sparkData} color={s.up === false ? "var(--amber)" : "var(--accent)"} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* Transfer volume chart */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>Transfer Volume</div>
              <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>Monthly USD sent</div>
            </div>
            <span className="badge badge-green">+12.4%</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}>
            {[3200, 4100, 3800, 5200, 4600, 6100, 5800, 7200, 6400, 8100, 7800, 9200].map((v, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, alignItems: "center" }}>
                <div style={{
                  width: "100%", borderRadius: "3px 3px 0 0",
                  background: i === 11 ? "var(--accent)" : i >= 9 ? "rgba(124,106,245,0.5)" : "var(--bg4)",
                  height: `${(v / 9200) * 100}px`, transition: "all 0.5s"
                }} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map(m => (
              <span key={m} style={{ fontSize: 10, color: "var(--text3)", flex: 1, textAlign: "center", fontFamily: "var(--font-mono)" }}>{m}</span>
            ))}
          </div>
        </div>

        {/* Currency distribution */}
        <div className="card">
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Currency Distribution</div>
          {[
            { c: "NGN", pct: 42, color: "#10d98f", flag: "🇳🇬" },
            { c: "INR", pct: 28, color: "#3d9bff", flag: "🇮🇳" },
            { c: "CNY", pct: 18, color: "#f5a623", flag: "🇨🇳" },
            { c: "MXN", pct: 12, color: "#7c6af5", flag: "🇲🇽" },
          ].map(({ c, pct, color, flag }) => (
            <div key={c} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "var(--text2)" }}>{flag} {c}</span>
                <span style={{ fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--text1)", fontWeight: 600 }}>{pct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ "--w": `${pct}%`, background: color, width: `${pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Send Money", icon: "send", color: "#7c6af5", page: "send" },
          { label: "Add Recipient", icon: "plus", color: "#10d98f", page: "recipients" },
          { label: "Deposit USDC", icon: "download", color: "#3d9bff", page: "wallet" },
          { label: "Smart Routing", icon: "brain", color: "#f5a623", page: "routing" },
        ].map((a) => (
          <button key={a.label} onClick={() => onNavigate(a.page)} style={{
            background: `${a.color}0f`, border: `1px solid ${a.color}25`, borderRadius: "var(--r-lg)",
            padding: "18px 16px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
            transition: "all 0.2s", textAlign: "left"
          }}
            onMouseEnter={e => { e.currentTarget.style.background = `${a.color}1a`; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = `${a.color}0f`; e.currentTarget.style.transform = "none"; }}>
            <div style={{ width: 38, height: 38, borderRadius: "var(--r-sm)", background: `${a.color}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={a.icon} size={18} color={a.color} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text1)" }}>{a.label}</span>
          </button>
        ))}
      </div>

      {/* Recent transactions */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>Recent Transactions</div>
          <button className="btn-ghost" onClick={() => addToast("Loading all transactions...", "info")} style={{ padding: "6px 14px", fontSize: 12 }}>View All</button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Recipient", "Amount", "Received", "Fee", "Route", "Status", "Date"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_TRANSACTIONS.slice(0, 5).map((tx) => (
                <tr key={tx.id} className="table-row" style={{ borderBottom: "1px solid var(--border)", cursor: "pointer", transition: "background 0.15s" }}
                  onClick={() => onNavigate("track")}>
                  <td style={{ padding: "12px 12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 20 }}>{tx.flag}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{tx.to}</div>
                        <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--font-mono)" }}>{tx.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 12px", fontSize: 14, fontWeight: 700, fontFamily: "var(--font-mono)" }}>${tx.amount.toLocaleString()}</td>
                  <td style={{ padding: "12px 12px", fontSize: 13, color: "var(--text2)", fontFamily: "var(--font-mono)" }}>{tx.received}</td>
                  <td style={{ padding: "12px 12px", fontSize: 13, color: "var(--text2)", fontFamily: "var(--font-mono)" }}>${tx.fee}</td>
                  <td style={{ padding: "12px 12px" }}>
                    <span className={`badge ${tx.route === "Morph" ? "badge-purple" : "badge-gray"}`}>{tx.route}</span>
                  </td>
                  <td style={{ padding: "12px 12px" }}>
                    <span className={`badge ${tx.status === "completed" ? "badge-green" : tx.status === "pending" ? "badge-amber" : "badge-blue"}`}>
                      {tx.status}
                    </span>
                  </td>
                  <td style={{ padding: "12px 12px", fontSize: 12, color: "var(--text3)" }}>{tx.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── SEND MONEY WIZARD ────────────────────────────────────────────────────────
const SendMoney = ({ addToast, onNavigate }) => {
  const [step, setStep] = useState(0);
  const [fromCountry, setFromCountry] = useState(COUNTRIES[0]);
  const [toCountry, setToCountry] = useState(COUNTRIES[1]);
  const [amount, setAmount] = useState("500");
  const [recipient, setRecipient] = useState(null);
  const [deliveryMethod, setDeliveryMethod] = useState("bank");
  const [selectedRoute, setSelectedRoute] = useState("morph");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const rate = FX_RATES[toCountry.currency] || 1;
  const receiveAmount = (parseFloat(amount || 0) * rate).toFixed(2);
  const fee = parseFloat(amount || 0) * (selectedRoute === "morph" ? 0.003 : selectedRoute === "stellar" ? 0.008 : 0.042);

  const steps = ["From/To", "Amount", "Recipient", "Delivery", "Route", "Confirm"];

  const handleConfirm = async () => {
    setProcessing(true);
    await new Promise(r => setTimeout(r, 2500));
    setProcessing(false);
    setDone(true);
    addToast("Transfer initiated! Settling on Morph...", "success");
  };

  if (done) return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: 24 }}>
      <div style={{ width: 100, height: 100, borderRadius: "50%", background: "rgba(16,217,143,0.15)", border: "2px solid var(--green)", display: "flex", alignItems: "center", justifyContent: "center", animation: "bounce 0.5s ease" }}>
        <Icon name="check" size={44} color="var(--green)" />
      </div>
      <div style={{ textAlign: "center" }}>
        <h2 style={{ fontFamily: "var(--font-head)", fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em" }}>Transfer Sent! 🎉</h2>
        <p style={{ color: "var(--text2)", marginTop: 8 }}>Your ${amount} is routing via Morph to {recipient?.name || "recipient"}</p>
      </div>
      <div className="card" style={{ width: "100%", maxWidth: 400 }}>
        {[
          ["Transfer ID", "RF-2025-00847"],
          ["Amount Sent", `$${amount} USD`],
          ["Recipient Receives", `${toCountry.currency} ${receiveAmount}`],
          ["Estimated Delivery", "~2 minutes"],
          ["Network Fee", `$${fee.toFixed(2)}`],
          ["Settlement", "Morph L2"],
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontSize: 13, color: "var(--text2)" }}>{k}</span>
            <span style={{ fontSize: 13, fontWeight: 600, fontFamily: "var(--font-mono)" }}>{v}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <button className="btn-ghost" onClick={() => { setDone(false); setStep(0); }}>Send Another</button>
        <button className="btn-green" onClick={() => onNavigate("track")}>Track Transfer →</button>
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 8 }}>Send Money</h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 32 }}>Powered by AI routing and Morph stablecoin settlement</p>

      <StepIndicator steps={steps} current={step} />

      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        {step === 0 && (
          <div className="card fade-in">
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 24 }}>Select corridors</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 16, alignItems: "end" }}>
              <div>
                <label>From</label>
                <select value={fromCountry.code} onChange={e => setFromCountry(COUNTRIES.find(c => c.code === e.target.value))}>
                  {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name} ({c.currency})</option>)}
                </select>
              </div>
              <div style={{ paddingBottom: 12, fontSize: 20, color: "var(--text3)", textAlign: "center" }}>⇄</div>
              <div>
                <label>To</label>
                <select value={toCountry.code} onChange={e => setToCountry(COUNTRIES.find(c => c.code === e.target.value))}>
                  {COUNTRIES.filter(c => c.code !== fromCountry.code).map(c => <option key={c.code} value={c.code}>{c.flag} {c.name} ({c.currency})</option>)}
                </select>
              </div>
            </div>
            <div className="divider" />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text3)", marginBottom: 16 }}>
              <span>Exchange rates update every 60s</span>
              <span style={{ color: "var(--green)" }}>✓ Best rate guaranteed</span>
            </div>
            <button className="btn-primary" onClick={() => setStep(1)} style={{ width: "100%", padding: "13px" }}>Continue →</button>
          </div>
        )}

        {step === 1 && (
          <div className="card fade-in">
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 24 }}>Enter amount</h3>
            <div>
              <label>You Send ({fromCountry.currency})</label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontSize: 20, fontWeight: 700, color: "var(--text3)" }}>$</div>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ paddingLeft: 36, fontSize: 28, fontWeight: 700, fontFamily: "var(--font-head)", height: 64 }} />
              </div>
            </div>
            <div className="divider" />
            <div style={{ background: "var(--bg3)", borderRadius: "var(--r-md)", padding: 16, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: "var(--text2)" }}>Exchange Rate</span>
                <span style={{ fontSize: 13, fontFamily: "var(--font-mono)", fontWeight: 600 }}>1 USD = {rate.toLocaleString()} {toCountry.currency}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: "var(--text2)" }}>Network Fee (Morph)</span>
                <span style={{ fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--green)", fontWeight: 600 }}>~$0.30</span>
              </div>
              <div className="divider" style={{ margin: "12px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>Recipient Gets</span>
                <span style={{ fontSize: 22, fontFamily: "var(--font-head)", fontWeight: 700, color: "var(--green)" }}>
                  {toCountry.currency} {parseFloat(receiveAmount).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {[100, 250, 500, 1000, 2500].map(v => (
                <button key={v} onClick={() => setAmount(String(v))} className="btn-ghost" style={{ padding: "6px 14px", fontSize: 13, borderColor: amount === String(v) ? "var(--accent)" : "var(--border2)", color: amount === String(v) ? "var(--accent2)" : "var(--text2)" }}>${v}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-ghost" onClick={() => setStep(0)} style={{ flex: 1 }}>← Back</button>
              <button className="btn-primary" onClick={() => setStep(2)} style={{ flex: 2 }}>Continue →</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="card fade-in">
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 24 }}>Select recipient</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {MOCK_RECIPIENTS.filter(r => r.country === toCountry.name || true).slice(0, 4).map(r => (
                <div key={r.id} onClick={() => setRecipient(r)} style={{
                  display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: "var(--r-lg)", border: `1px solid ${recipient?.id === r.id ? "var(--accent)" : "var(--border)"}`,
                  background: recipient?.id === r.id ? "rgba(124,106,245,0.08)" : "var(--bg3)", cursor: "pointer", transition: "all 0.2s"
                }}>
                  <Avatar initials={r.avatar} color={r.color} size={40} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text2)" }}>{r.flag} {r.country} · {r.bank} · {r.account}</div>
                  </div>
                  {recipient?.id === r.id && <Icon name="check" size={18} color="var(--accent)" />}
                </div>
              ))}
            </div>
            <button className="btn-ghost" style={{ width: "100%", marginBottom: 20, display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
              <Icon name="plus" size={16} color="var(--text2)" /> Add New Recipient
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-ghost" onClick={() => setStep(1)} style={{ flex: 1 }}>← Back</button>
              <button className="btn-primary" onClick={() => recipient && setStep(3)} style={{ flex: 2, opacity: recipient ? 1 : 0.5 }}>Continue →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card fade-in">
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 24 }}>Delivery method</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
              {[
                { id: "bank", label: "Bank Transfer", icon: "🏦", desc: "1-3 business days" },
                { id: "mobile", label: "Mobile Money", icon: "📱", desc: "Instant delivery" },
                { id: "wallet", label: "Crypto Wallet", icon: "💎", desc: "~2 minutes" },
                { id: "cash", label: "Cash Pickup", icon: "💵", desc: "Same day" },
              ].map(m => (
                <div key={m.id} onClick={() => setDeliveryMethod(m.id)} style={{
                  padding: 16, borderRadius: "var(--r-lg)", border: `1px solid ${deliveryMethod === m.id ? "var(--accent)" : "var(--border)"}`,
                  background: deliveryMethod === m.id ? "rgba(124,106,245,0.08)" : "var(--bg3)", cursor: "pointer", textAlign: "center", transition: "all 0.2s"
                }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{m.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>{m.desc}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-ghost" onClick={() => setStep(2)} style={{ flex: 1 }}>← Back</button>
              <button className="btn-primary" onClick={() => setStep(4)} style={{ flex: 2 }}>Continue →</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="fade-in">
            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: "rgba(124,106,245,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="cpu" size={14} color="var(--accent)" />
                </div>
                <span style={{ fontSize: 14, fontWeight: 600 }}>AI Route Optimization</span>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", animation: "pulse 1.5s infinite" }} />
                <span style={{ fontSize: 12, color: "var(--green)" }}>Analyzing routes...</span>
              </div>
              <RouteViz />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {ROUTES.map(r => (
                <div key={r.id} onClick={() => setSelectedRoute(r.id)} style={{
                  padding: 20, borderRadius: "var(--r-lg)", border: `2px solid ${selectedRoute === r.id ? r.color : "var(--border)"}`,
                  background: selectedRoute === r.id ? `${r.color}0a` : "var(--bg2)", cursor: "pointer", transition: "all 0.2s"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 12, height: 12, borderRadius: "50%", background: selectedRoute === r.id ? r.color : "var(--bg4)", border: `2px solid ${r.color}`, transition: "all 0.2s" }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</div>
                        <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 3, fontFamily: "var(--font-mono)" }}>{r.desc}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span className="badge" style={{ background: `${r.color}20`, color: r.color, border: `1px solid ${r.color}40`, marginBottom: 8 }}>{r.badge}</span>
                      <div style={{ fontSize: 13, color: "var(--text2)" }}>{r.time} · {r.fee}% fee</div>
                    </div>
                  </div>
                  {r.savings > 0 && (
                    <div style={{ marginTop: 12, fontSize: 12, color: "var(--green)", display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="trending" size={13} color="var(--green)" />
                      Save {r.savings}% vs traditional wire · ~${(parseFloat(amount) * (0.042 - r.fee / 100)).toFixed(2)} saved on this transfer
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button className="btn-ghost" onClick={() => setStep(3)} style={{ flex: 1 }}>← Back</button>
              <button className="btn-primary" onClick={() => setStep(5)} style={{ flex: 2 }}>Continue →</button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="card fade-in">
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 24 }}>Confirm transfer</h3>
            {[
              ["From", `${fromCountry.flag} ${fromCountry.name}`],
              ["To", `${toCountry.flag} ${toCountry.name}`],
              ["Recipient", recipient?.name || "—"],
              ["You Send", `$${parseFloat(amount).toLocaleString()} USD`],
              ["They Receive", `${toCountry.currency} ${parseFloat(receiveAmount).toLocaleString(undefined, { maximumFractionDigits: 0 })}`],
              ["Network Fee", `$${fee.toFixed(2)} (${(fee / parseFloat(amount) * 100).toFixed(2)}%)`],
              ["Route", ROUTES.find(r => r.id === selectedRoute)?.name || ""],
              ["Estimated Time", ROUTES.find(r => r.id === selectedRoute)?.time || ""],
              ["Delivery Method", deliveryMethod === "bank" ? "Bank Transfer" : deliveryMethod === "mobile" ? "Mobile Money" : deliveryMethod === "wallet" ? "Crypto Wallet" : "Cash Pickup"],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontSize: 13, color: "var(--text2)" }}>{k}</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: 24, background: "rgba(16,217,143,0.08)", border: "1px solid rgba(16,217,143,0.2)", borderRadius: "var(--r-md)", padding: 14, display: "flex", gap: 10, alignItems: "flex-start" }}>
              <Icon name="shield" size={16} color="var(--green)" />
              <span style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.5 }}>Transfer secured by Morph L2. Funds are escrowed in USDC until delivery is confirmed by our local partner network.</span>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button className="btn-ghost" onClick={() => setStep(4)} style={{ flex: 1 }}>← Back</button>
              <button className="btn-green" onClick={handleConfirm} disabled={processing} style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {processing
                  ? <><div style={{ width: 16, height: 16, border: "2px solid rgba(0,26,14,0.3)", borderTopColor: "#001a0e", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Processing...</>
                  : <><Icon name="zap" size={16} color="#001a0e" /> Confirm & Send</>
                }
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── TRACK TRANSFER ───────────────────────────────────────────────────────────
const TrackTransfer = ({ addToast }) => {
  const [activeStage, setActiveStage] = useState(3);
  const [timeLeft, setTimeLeft] = useState(87);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveStage(p => {
        if (p < 4) {
          addToast("Transfer stage updated", "success");
          return p + 1;
        }
        return p;
      });
    }, 8000);
    return () => clearInterval(t);
  }, [addToast]);

  const stages = [
    { label: "Initiated", desc: "Transfer request received and verified", time: "14:22:01", icon: "send" },
    { label: "Converting to USDC", desc: "USD → USDC via integrated DEX", time: "14:22:15", icon: "refresh" },
    { label: "Settled on Morph", desc: "USDC locked in Morph escrow contract", time: "14:22:38", icon: "shield" },
    { label: "Routed to Partner", desc: "Funds dispatched to local network partner", time: "14:23:05", icon: "globe" },
    { label: "Delivered", desc: "Funds credited to recipient account", time: "—", icon: "check" },
  ];

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Live Tracking</h1>
          <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>Transfer RF-2025-00847 · Real-time updates</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", background: "rgba(16,217,143,0.08)", border: "1px solid rgba(16,217,143,0.2)", borderRadius: "var(--r-md)", padding: "8px 16px" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", animation: "pulse 1.5s infinite" }} />
          <span style={{ fontSize: 13, color: "var(--green)", fontWeight: 600 }}>Live</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 20 }}>
        <div>
          {/* Timeline */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 24 }}>Transfer Timeline</div>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 19, top: 0, bottom: 0, width: 2, background: "var(--bg4)", borderRadius: 1 }} />
              <div style={{ position: "absolute", left: 19, top: 0, width: 2, height: `${Math.min(activeStage / (stages.length - 1) * 100, 100)}%`, background: "linear-gradient(to bottom, var(--green), var(--accent))", borderRadius: 1, transition: "height 0.8s ease" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                {stages.map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 20, paddingBottom: i < stages.length - 1 ? 28 : 0, position: "relative" }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: "50%", flexShrink: 0, position: "relative", zIndex: 1,
                      background: i < activeStage ? "rgba(16,217,143,0.15)" : i === activeStage ? "rgba(124,106,245,0.15)" : "var(--bg3)",
                      border: `2px solid ${i < activeStage ? "var(--green)" : i === activeStage ? "var(--accent)" : "var(--bg4)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.5s"
                    }}>
                      <Icon name={i < activeStage ? "check" : s.icon} size={16} color={i < activeStage ? "var(--green)" : i === activeStage ? "var(--accent2)" : "var(--text3)"} />
                      {i === activeStage && <div style={{ position: "absolute", inset: -4, borderRadius: "50%", border: "2px solid var(--accent)", opacity: 0.4, animation: "pulse 1.5s infinite" }} />}
                    </div>
                    <div style={{ paddingTop: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, color: i <= activeStage ? "var(--text1)" : "var(--text3)" }}>{s.label}</div>
                      <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 3 }}>{s.desc}</div>
                      {s.time !== "—" && i <= activeStage && <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4, fontFamily: "var(--font-mono)" }}>{s.time} UTC</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Blockchain panel */}
          <div className="card">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="activity" size={16} color="var(--accent)" />
              On-Chain Confirmation
            </div>
            <div style={{ background: "var(--bg1)", borderRadius: "var(--r-md)", padding: 16, fontFamily: "var(--font-mono)", fontSize: 12 }}>
              {[
                ["Block", "#1,842,291"],
                ["Tx Hash", "0x7f3a...e8b2"],
                ["Network", "Morph L2"],
                ["Gas Used", "21,000"],
                ["Gas Price", "0.001 Gwei"],
                ["Contract", "0xRailFlow...Escrow"],
                ["USDC Amount", "500.00"],
                ["Status", "CONFIRMED ✓"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ color: "var(--text3)" }}>{k}</span>
                  <span style={{ color: k === "Status" ? "var(--green)" : "var(--text2)", fontWeight: k === "Status" ? 700 : 400 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Countdown */}
          <div className="card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>Estimated Arrival</div>
            <div style={{ fontSize: 52, fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--green)", letterSpacing: "-0.04em" }}>
              {timeLeft > 0 ? `0:${String(timeLeft).padStart(2, "0")}` : "✓"}
            </div>
            <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 8 }}>
              {timeLeft > 0 ? "seconds remaining" : "Delivered!"}
            </div>
          </div>

          {/* Transfer summary */}
          <div className="card">
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Transfer Summary</div>
            {[
              ["Sender", "James D."],
              ["Recipient", "Amara O."],
              ["Amount", "$500.00"],
              ["They Receive", "₦825,000"],
              ["Route", "Morph L2"],
              ["Status", activeStage >= 4 ? "Delivered" : "In Progress"],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span style={{ color: "var(--text2)" }}>{k}</span>
                <span style={{ fontWeight: 600, color: k === "Status" ? (activeStage >= 4 ? "var(--green)" : "var(--amber)") : "var(--text1)" }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Fee breakdown */}
          <div className="card">
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Fee Transparency</div>
            {[
              ["RailFlow Fee", "$0.00", "var(--green)"],
              ["Morph Network", "$0.15", "var(--text1)"],
              ["FX Conversion", "$1.50", "var(--text1)"],
              ["Partner Fee", "$0.45", "var(--text1)"],
            ].map(([k, v, c]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span style={{ color: "var(--text2)" }}>{k}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: c }}>{v}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", fontSize: 14 }}>
              <span style={{ fontWeight: 600 }}>Total</span>
              <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>$2.10</span>
            </div>
            <div style={{ marginTop: 8, background: "rgba(16,217,143,0.08)", borderRadius: "var(--r-sm)", padding: "8px 12px", fontSize: 12, color: "var(--green)" }}>
              💡 You saved $18.90 vs SWIFT ($21.00)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── WALLET ───────────────────────────────────────────────────────────────────
const Wallet = ({ addToast }) => {
  const [modal, setModal] = useState(null);
  const [modalAmount, setModalAmount] = useState("");
  const [loadingAction, setLoadingAction] = useState(false);

  const balances = [
    { symbol: "USDC", name: "USD Coin", balance: 4825.50, value: 4825.50, icon: "💵", color: "#3d9bff", chain: "Morph L2", change: "+$24.20" },
    { symbol: "USDT", name: "Tether USD", balance: 1200.00, value: 1200.00, icon: "💚", color: "#10d98f", chain: "Morph L2", change: "+$0.00" },
    { symbol: "ETH", name: "Ethereum", balance: 0.82, value: 2649.12, icon: "⟠", color: "#7c6af5", chain: "Ethereum", change: "+$112.30" },
    { symbol: "USD", name: "US Dollar", balance: 320.00, value: 320.00, icon: "🏦", color: "#f5a623", chain: "Fiat", change: "+$0.00" },
  ];

  const handleAction = async () => {
    setLoadingAction(true);
    await new Promise(r => setTimeout(r, 1800));
    setLoadingAction(false);
    addToast(`${modal === "deposit" ? "Deposit" : "Withdrawal"} of $${modalAmount} initiated`, "success");
    setModal(null);
    setModalAmount("");
  };

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Wallet</h1>
          <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>Manage your multi-currency balances</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-ghost" onClick={() => setModal("withdraw")} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="upload" size={14} color="var(--text2)" /> Withdraw
          </button>
          <button className="btn-primary" onClick={() => setModal("deposit")} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="download" size={14} color="white" /> Deposit
          </button>
        </div>
      </div>

      {/* Total balance */}
      <div className="card" style={{ marginBottom: 20, background: "linear-gradient(135deg, rgba(124,106,245,0.1), rgba(16,217,143,0.05))", borderColor: "rgba(124,106,245,0.2)" }}>
        <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 8 }}>Total Portfolio Value</div>
        <div style={{ fontFamily: "var(--font-head)", fontSize: 44, fontWeight: 700, letterSpacing: "-0.04em" }}>$9,094.62</div>
        <div style={{ fontSize: 13, color: "var(--green)", marginTop: 6 }}>↑ +$136.50 today (+1.52%)</div>
        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", height: 6, borderRadius: 3, overflow: "hidden", gap: 2 }}>
            {[53, 14, 29, 4].map((w, i) => (
              <div key={i} style={{ width: `${w}%`, background: ["#3d9bff", "#10d98f", "#7c6af5", "#f5a623"][i], borderRadius: i === 0 ? "3px 0 0 3px" : i === 3 ? "0 3px 3px 0" : 0 }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: 10 }}>
            {balances.map(b => (
              <div key={b.symbol} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: b.color }} />
                <span style={{ fontSize: 11, color: "var(--text2)" }}>{b.symbol}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Balances */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 24 }}>
        {balances.map(b => (
          <div key={b.symbol} className="stat-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${b.color}15`, border: `1.5px solid ${b.color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{b.icon}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{b.symbol}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)" }}>{b.chain}</div>
                </div>
              </div>
              <MiniBar data={[60, 70, 65, 80, 75, 90, 85, 95]} color={b.color} />
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "var(--font-mono)", marginBottom: 4 }}>{b.balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, color: "var(--text2)" }}>${b.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              <span style={{ fontSize: 12, color: "var(--green)" }}>{b.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Transaction history */}
      <div className="card">
        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Wallet Activity</div>
        {MOCK_TRANSACTIONS.map(tx => (
          <div key={tx.id} className="table-row" style={{ display: "flex", alignItems: "center", padding: "14px 0", borderBottom: "1px solid var(--border)", gap: 14 }}>
            <div style={{ width: 36, height: 36, borderRadius: "var(--r-sm)", background: "rgba(16,217,143,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="send" size={15} color="var(--green)" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Sent to {tx.to} {tx.flag}</div>
              <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--font-mono)", marginTop: 2 }}>{tx.date} · {tx.route}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--red)", fontFamily: "var(--font-mono)" }}>-${tx.amount}</div>
              <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>Fee: ${tx.fee}</div>
            </div>
            <span className={`badge ${tx.status === "completed" ? "badge-green" : tx.status === "pending" ? "badge-amber" : "badge-blue"}`}>{tx.status}</span>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)" }}
          onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="card fade-in" style={{ width: 400, padding: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>{modal === "deposit" ? "Deposit Funds" : "Withdraw Funds"}</h3>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} color="var(--text2)" />
              </button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label>Amount (USDC)</label>
              <input type="number" value={modalAmount} onChange={e => setModalAmount(e.target.value)} placeholder="0.00" style={{ fontSize: 22, fontWeight: 700 }} />
            </div>
            {modal === "deposit" && (
              <div style={{ background: "var(--bg3)", borderRadius: "var(--r-md)", padding: 14, marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 8 }}>Morph L2 Deposit Address</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text1)", wordBreak: "break-all" }}>0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b</div>
              </div>
            )}
            <button className={modal === "deposit" ? "btn-primary" : "btn-ghost"} onClick={handleAction} disabled={loadingAction || !modalAmount}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: (!modalAmount || loadingAction) ? 0.6 : 1 }}>
              {loadingAction ? <><div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Processing...</> : `Confirm ${modal === "deposit" ? "Deposit" : "Withdrawal"}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── RECIPIENTS ───────────────────────────────────────────────────────────────
const Recipients = ({ addToast }) => {
  const [recipients, setRecipients] = useState(MOCK_RECIPIENTS);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newR, setNewR] = useState({ name: "", country: "Nigeria", bank: "", account: "" });
  const [deletingId, setDeletingId] = useState(null);

  const filtered = recipients.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.country.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!newR.name || !newR.bank) { addToast("Please fill required fields", "error"); return; }
    const colors = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"];
    const r = {
      id: Date.now(), name: newR.name, country: newR.country,
      flag: COUNTRIES.find(c => c.name === newR.country)?.flag || "🌍",
      bank: newR.bank, account: `****${Math.floor(1000 + Math.random() * 9000)}`,
      avatar: newR.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase(),
      color: colors[Math.floor(Math.random() * colors.length)]
    };
    setRecipients(p => [...p, r]);
    addToast("Recipient added successfully", "success");
    setShowModal(false);
    setNewR({ name: "", country: "Nigeria", bank: "", account: "" });
  };

  const handleDelete = (id) => {
    setDeletingId(id);
    setTimeout(() => { setRecipients(p => p.filter(r => r.id !== id)); addToast("Recipient removed", "info"); setDeletingId(null); }, 400);
  };

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Recipients</h1>
          <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>{filtered.length} saved contacts</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Icon name="plus" size={16} color="white" /> Add Recipient
        </button>
      </div>

      <div style={{ position: "relative", marginBottom: 20 }}>
        <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}>
          <Icon name="search" size={16} color="var(--text3)" />
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or country..." style={{ paddingLeft: 44 }} />
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
          <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>No recipients found</div>
          <div style={{ color: "var(--text2)", fontSize: 14 }}>Try a different search or add a new recipient</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
          {filtered.map(r => (
            <div key={r.id} className="card" style={{ transition: "all 0.3s", opacity: deletingId === r.id ? 0 : 1, transform: deletingId === r.id ? "scale(0.95)" : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Avatar initials={r.avatar} color={r.color} size={44} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>{r.flag} {r.country}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: "var(--r-sm)" }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}>
                    <Icon name="edit" size={15} color="var(--text3)" />
                  </button>
                  <button onClick={() => handleDelete(r.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: "var(--r-sm)" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,77,106,0.1)"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}>
                    <Icon name="trash" size={15} color="var(--red)" />
                  </button>
                </div>
              </div>
              <div style={{ background: "var(--bg3)", borderRadius: "var(--r-sm)", padding: 12 }}>
                <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>{r.bank}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600 }}>{r.account}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)" }}
          onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="card fade-in" style={{ width: 420, padding: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Add New Recipient</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} color="var(--text2)" />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div><label>Full Name *</label><input value={newR.name} onChange={e => setNewR({ ...newR, name: e.target.value })} placeholder="John Doe" /></div>
              <div>
                <label>Country *</label>
                <select value={newR.country} onChange={e => setNewR({ ...newR, country: e.target.value })}>
                  {COUNTRIES.slice(1).map(c => <option key={c.code} value={c.name}>{c.flag} {c.name}</option>)}
                </select>
              </div>
              <div><label>Bank / Institution *</label><input value={newR.bank} onChange={e => setNewR({ ...newR, bank: e.target.value })} placeholder="Bank name or mobile wallet" /></div>
              <div><label>Account Number</label><input value={newR.account} onChange={e => setNewR({ ...newR, account: e.target.value })} placeholder="1234567890" /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <button className="btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn-primary" onClick={handleAdd} style={{ flex: 2 }}>Add Recipient</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── SMART ROUTING ────────────────────────────────────────────────────────────
const SmartRouting = ({ addToast }) => {
  const [activeCorr, setActiveCorr] = useState(0);

  const corridors = [
    { from: "🇺🇸 USA", to: "🇳🇬 Nigeria", vol: "$8.2M", best: "Morph", savings: "89%", speed: "2 min" },
    { from: "🇺🇸 USA", to: "🇮🇳 India", vol: "$5.1M", best: "Morph", savings: "84%", speed: "3 min" },
    { from: "🇬🇧 UK", to: "🇵🇭 Philippines", vol: "$3.4M", best: "Stellar", savings: "76%", speed: "8 min" },
    { from: "🇺🇸 USA", to: "🇲🇽 Mexico", vol: "$2.9M", best: "Morph", savings: "81%", speed: "2 min" },
    { from: "🇦🇪 UAE", to: "🇮🇳 India", vol: "$4.7M", best: "Morph", savings: "86%", speed: "2 min" },
  ];

  const insights = [
    { icon: "🕐", text: "Sending at 2–4 PM UTC saves 1.2% on USD/NGN", tag: "Timing" },
    { icon: "⚡", text: "Morph route currently 3x faster than Stellar for Asia corridors", tag: "Speed" },
    { icon: "💰", text: "Batching transfers above $1,000 reduces fees by an additional 0.15%", tag: "Savings" },
    { icon: "📈", text: "USD/INR rate 0.3% above 30-day average — optimal to send now", tag: "Rate Alert" },
    { icon: "🛡️", text: "USDC liquidity on Morph is at 6-month high — zero slippage likely", tag: "Liquidity" },
  ];

  const railComparison = [
    { rail: "Morph L2", speed: "~2 min", fee: "0.3%", finality: "Instant", uptime: "99.99%", score: 98 },
    { rail: "Stellar", speed: "~8 min", fee: "0.8%", finality: "5s", uptime: "99.9%", score: 84 },
    { rail: "Polygon", speed: "~5 min", fee: "0.6%", finality: "2s", uptime: "99.8%", score: 79 },
    { rail: "SWIFT", speed: "1-3 days", fee: "3-5%", finality: "24h", uptime: "99.5%", score: 42 },
    { rail: "Wise", speed: "2-24h", fee: "1.2%", finality: "Batch", uptime: "99.7%", score: 61 },
  ];

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Smart Routing Intelligence</h1>
        <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>AI-powered rail optimization across 82 countries and 20+ networks</p>
      </div>

      {/* AI Insights */}
      <div className="card" style={{ marginBottom: 20, background: "linear-gradient(135deg, rgba(124,106,245,0.08), rgba(16,217,143,0.04))", borderColor: "rgba(124,106,245,0.2)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Icon name="cpu" size={18} color="var(--accent)" />
          <span style={{ fontWeight: 600, fontSize: 15 }}>AI Insights</span>
          <span className="badge badge-purple">Live</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
          {insights.map((ins, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", borderRadius: "var(--r-md)", padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 20 }}>{ins.icon}</span>
                <span className="badge badge-purple" style={{ fontSize: 10 }}>{ins.tag}</span>
              </div>
              <p style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.5 }}>{ins.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Rail comparison */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Rail Performance Comparison</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Network", "Speed", "Fee", "Finality", "Uptime", "AI Score"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 14px", fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {railComparison.map((r, i) => (
                <tr key={r.rail} className="table-row" style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "14px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {i === 0 && <span className="badge badge-green" style={{ fontSize: 9 }}>RECOMMENDED</span>}
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{r.rail}</span>
                    </div>
                  </td>
                  <td style={{ padding: "14px 14px", fontSize: 13, fontFamily: "var(--font-mono)", color: i === 0 ? "var(--green)" : "var(--text2)" }}>{r.speed}</td>
                  <td style={{ padding: "14px 14px", fontSize: 13, fontFamily: "var(--font-mono)", color: i === 0 ? "var(--green)" : "var(--text2)" }}>{r.fee}</td>
                  <td style={{ padding: "14px 14px", fontSize: 13, color: "var(--text2)" }}>{r.finality}</td>
                  <td style={{ padding: "14px 14px", fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--text2)" }}>{r.uptime}</td>
                  <td style={{ padding: "14px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ flex: 1, height: 6, background: "var(--bg4)", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${r.score}%`, height: "100%", background: r.score > 90 ? "var(--green)" : r.score > 70 ? "var(--accent)" : r.score > 50 ? "var(--amber)" : "var(--red)", borderRadius: 3, transition: "width 1s ease" }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, fontFamily: "var(--font-mono)", color: r.score > 90 ? "var(--green)" : "var(--text2)", minWidth: 28 }}>{r.score}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top corridors */}
      <div className="card">
        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Top Corridors · 24h Volume</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {corridors.map((c, i) => (
            <div key={i} onClick={() => setActiveCorr(i)} style={{
              display: "flex", alignItems: "center", gap: 16, padding: "16px 20px", borderRadius: "var(--r-lg)", border: `1px solid ${activeCorr === i ? "var(--accent)" : "var(--border)"}`,
              background: activeCorr === i ? "rgba(124,106,245,0.06)" : "var(--bg3)", cursor: "pointer", transition: "all 0.2s"
            }}>
              <div style={{ fontSize: 22, minWidth: 100 }}>{c.from} → {c.to.split(" ")[1]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{c.from} → {c.to}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text1)" }}>{c.vol}</div>
                <div style={{ fontSize: 10, color: "var(--text3)" }}>volume</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <span className="badge badge-purple">{c.best}</span>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--green)" }}>{c.savings}</div>
                <div style={{ fontSize: 10, color: "var(--text3)" }}>savings</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, color: "var(--blue)", fontFamily: "var(--font-mono)" }}>{c.speed}</div>
                <div style={{ fontSize: 10, color: "var(--text3)" }}>delivery</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
const Settings = ({ addToast }) => {
  const [activeTab, setActiveTab] = useState("profile");
  const [kycStatus, setKycStatus] = useState("verified");
  const [notifications, setNotifications] = useState({ transfers: true, rates: true, security: true, marketing: false });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 1200));
    setSaving(false);
    addToast("Settings saved successfully", "success");
  };

  const tabs = ["profile", "security", "notifications", "kyc", "wallets"];

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Settings</h1>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 24, background: "var(--bg2)", padding: 6, borderRadius: "var(--r-lg)", border: "1px solid var(--border)", width: "fit-content", flexWrap: "wrap" }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            background: activeTab === t ? "var(--bg4)" : "transparent",
            border: activeTab === t ? "1px solid var(--border2)" : "1px solid transparent",
            borderRadius: "var(--r-md)", padding: "7px 16px", fontSize: 13, fontFamily: "var(--font)",
            color: activeTab === t ? "var(--text1)" : "var(--text2)", cursor: "pointer", fontWeight: activeTab === t ? 600 : 400, transition: "all 0.2s", textTransform: "capitalize"
          }}>{t}</button>
        ))}
      </div>

      <div style={{ maxWidth: 600 }}>
        {activeTab === "profile" && (
          <div className="card fade-in">
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28, paddingBottom: 24, borderBottom: "1px solid var(--border)" }}>
              <Avatar initials="JD" color="var(--accent)" size={64} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>James Davidson</div>
                <div style={{ color: "var(--text2)", fontSize: 14 }}>james@example.com</div>
                <div className="badge badge-green" style={{ marginTop: 8, fontSize: 10 }}>✓ KYC Verified</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[["Full Name", "James Davidson"], ["Email", "james@example.com"], ["Phone", "+1 415 555 0142"], ["Country", "United States"]].map(([l, v]) => (
                <div key={l}><label>{l}</label><input defaultValue={v} /></div>
              ))}
            </div>
            <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop: 24, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              {saving ? <><div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Saving...</> : "Save Changes"}
            </button>
          </div>
        )}

        {activeTab === "security" && (
          <div className="card fade-in">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Security Settings</div>
            {[
              { label: "Two-Factor Authentication", desc: "Protect your account with 2FA via authenticator app", enabled: true },
              { label: "Login Notifications", desc: "Get alerted when a new device signs in", enabled: true },
              { label: "Transfer Confirmations", desc: "Require email confirmation for transfers over $500", enabled: false },
              { label: "API Access", desc: "Enable programmatic access to your account", enabled: false },
            ].map((s, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.label}</div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 3 }}>{s.desc}</div>
                </div>
                <div style={{ width: 44, height: 24, borderRadius: 12, background: s.enabled ? "var(--accent)" : "var(--bg4)", position: "relative", cursor: "pointer", flexShrink: 0, border: "1px solid var(--border2)" }}
                  onClick={() => addToast(`${s.label} ${s.enabled ? "disabled" : "enabled"}`, "info")}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 2, left: s.enabled ? 22 : 2, transition: "left 0.2s" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="card fade-in">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Notification Preferences</div>
            {[
              { key: "transfers", label: "Transfer Updates", desc: "Status changes for your transfers" },
              { key: "rates", label: "Rate Alerts", desc: "Favorable exchange rate notifications" },
              { key: "security", label: "Security Alerts", desc: "Suspicious activity and login alerts" },
              { key: "marketing", label: "Product Updates", desc: "New features and promotional offers" },
            ].map(n => (
              <div key={n.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{n.label}</div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 3 }}>{n.desc}</div>
                </div>
                <div style={{ width: 44, height: 24, borderRadius: 12, background: notifications[n.key] ? "var(--accent)" : "var(--bg4)", position: "relative", cursor: "pointer", flexShrink: 0, border: "1px solid var(--border2)", transition: "background 0.2s" }}
                  onClick={() => setNotifications(p => ({ ...p, [n.key]: !p[n.key] }))}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 2, left: notifications[n.key] ? 22 : 2, transition: "left 0.2s" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "kyc" && (
          <div className="card fade-in">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Identity Verification (KYC)</div>
            <div style={{ background: "rgba(16,217,143,0.08)", border: "1px solid rgba(16,217,143,0.2)", borderRadius: "var(--r-md)", padding: 16, marginBottom: 24, display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(16,217,143,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="check" size={20} color="var(--green)" />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: "var(--green)" }}>Identity Verified</div>
                <div style={{ fontSize: 12, color: "var(--text2)" }}>KYC Level 2 · Verified Jan 2025 · Up to $50,000/day</div>
              </div>
            </div>
            {[
              { label: "Government ID", status: "Verified", icon: "✓" },
              { label: "Proof of Address", status: "Verified", icon: "✓" },
              { label: "Selfie Verification", status: "Verified", icon: "✓" },
              { label: "Source of Funds", status: "Pending", icon: "⏳" },
            ].map(d => (
              <div key={d.label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 14 }}>{d.label}</div>
                <span className={`badge ${d.status === "Verified" ? "badge-green" : "badge-amber"}`}>{d.icon} {d.status}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "wallets" && (
          <div className="card fade-in">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Connected Wallets</div>
            {[
              { name: "MetaMask", address: "0x1a2b...3c4d", network: "Ethereum / Morph L2", icon: "🦊", connected: true },
              { name: "WalletConnect", address: "Not connected", network: "Multi-chain", icon: "🔗", connected: false },
              { name: "Coinbase Wallet", address: "Not connected", network: "Base / Ethereum", icon: "🔵", connected: false },
            ].map(w => (
              <div key={w.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--border)" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "var(--r-sm)", background: "var(--bg3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{w.icon}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{w.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text2)", fontFamily: "var(--font-mono)" }}>{w.address}</div>
                    <div style={{ fontSize: 11, color: "var(--text3)" }}>{w.network}</div>
                  </div>
                </div>
                <button onClick={() => addToast(w.connected ? "Wallet disconnected" : "Connecting wallet...", w.connected ? "info" : "success")}
                  className={w.connected ? "btn-ghost" : "btn-primary"} style={{ padding: "7px 16px", fontSize: 13 }}>
                  {w.connected ? "Disconnect" : "Connect"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── APP SHELL ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  const [collapsed, setCollapsed] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(p => p.filter(t => t.id !== id));
  }, []);

  const isDashboard = !["landing", "login", "signup"].includes(page);
  const sidebarW = isDashboard ? (collapsed ? 64 : 224) : 0;

  const pageComponents = {
    dashboard: <Dashboard onNavigate={setPage} addToast={addToast} />,
    send: <SendMoney addToast={addToast} onNavigate={setPage} />,
    track: <TrackTransfer addToast={addToast} />,
    wallet: <Wallet addToast={addToast} />,
    recipients: <Recipients addToast={addToast} />,
    routing: <SmartRouting addToast={addToast} />,
    settings: <Settings addToast={addToast} />,
  };

  return (
    <>
      <style>{styles}</style>
      {page === "landing" && <LandingPage onNavigate={setPage} />}
      {page === "login" && <AuthPage mode="login" onNavigate={setPage} addToast={addToast} />}
      {page === "signup" && <AuthPage mode="signup" onNavigate={setPage} addToast={addToast} />}

      {isDashboard && (
        <>
          <Sidebar activePage={page} onNavigate={setPage} collapsed={collapsed} setCollapsed={setCollapsed} />
          <Topbar sidebarW={sidebarW} addToast={addToast} onNavigate={setPage} notifCount={3} />
          <main style={{ marginLeft: sidebarW, paddingTop: 60, minHeight: "100vh", background: "var(--bg0)", transition: "margin-left 0.25s" }}>
            <div style={{ padding: "32px 28px", maxWidth: 1200 }}>
              {pageComponents[page] || <Dashboard onNavigate={setPage} addToast={addToast} />}
            </div>
          </main>
        </>
      )}

      <ToastContext toasts={toasts} removeToast={removeToast} />
    </>
  );
}
