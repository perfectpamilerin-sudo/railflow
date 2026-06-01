import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Skeleton } from "../components/ui/index.js";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MetamaskConnect from "../components/MetamaskConnect";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const { user: authUser, logout } = useAuth();

  useEffect(() => {
    if (authUser) setUser(authUser);
  }, [authUser]);

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Dashboard</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <Link to="/"><button className="btn-ghost">Home</button></Link>
          <button className="btn-ghost" onClick={onLogout}>Logout</button>
        </div>
      </div>

      {user ? (
        <div style={{ marginTop: 16 }}>
          <h3>Welcome, {user.fullName || user.email}</h3>
          <pre style={{ marginTop: 12, background: "var(--bg2)", padding: 12, borderRadius: 8 }}>{JSON.stringify(user, null, 2)}</pre>
        </div>
      ) : (
        <div style={{ marginTop: 16 }}>
          <Skeleton height={18} width="40%" />
          <div style={{ marginTop: 12 }}>
            <Skeleton height={14} width="80%" />
            <Skeleton height={14} width="60%" style={{ marginTop: 8 }} />
          </div>
        </div>
      )}

      <MetamaskConnect />

      {error && <div style={{ color: "var(--red)", marginTop: 12 }}>{error}</div>}
    </div>
  );
}
