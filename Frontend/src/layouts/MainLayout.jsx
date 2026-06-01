import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function MainLayout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{ width: 260, padding: 20, borderRight: "1px solid rgba(255,255,255,0.04)", background: "#06060a" }}>
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ color: "#fff", fontSize: 18 }}>RailFlow</h3>
          <p style={{ color: "#9b9bb0", fontSize: 13 }}>{user?.fullName || user?.email}</p>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link to="/dashboard" className="sidebar-link">Dashboard</Link>
          <Link to="/wallets" className="sidebar-link">Wallets</Link>
          <Link to="/send" className="sidebar-link">Send Money</Link>
          <Link to="/recipients" className="sidebar-link">Recipients</Link>
          <Link to="/transfers" className="sidebar-link">Transfers</Link>
        </nav>
        <div style={{ marginTop: 24 }}>
          <button className="btn-ghost" onClick={logout}>Sign out</button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: 28 }}>
        {children}
      </main>
    </div>
  );
}
