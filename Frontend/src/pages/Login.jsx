import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useForm } from "react-hook-form";
import { ApiError } from "../api/client.js";
import { parseValidationMessage } from "../utils/errorHelpers.js";

export default function Login() {
  const [serverError, setServerError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm();

  const submit = async (values) => {
    setServerError(null);
    try {
      await login(values);
      navigate("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        const { message, fieldErrors } = parseValidationMessage(err.message);
        Object.entries(fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
        setServerError(message || "Login failed");
      } else {
        setServerError(err.message || "Login failed");
      }
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Sign In</h2>
      <form onSubmit={handleSubmit(submit)} style={{ maxWidth: 420, marginTop: 16 }}>
        <label>Email</label>
        <input {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" } })} placeholder="you@example.com" />
        {errors.email && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.email.message}</div>}
        <div style={{ height: 12 }} />
        <label>Password</label>
        <input type="password" {...register("password", { required: "Password is required" })} placeholder="••••••••" />
        {errors.password && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.password.message}</div>}
        <div style={{ height: 16 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-primary" type="submit" disabled={isSubmitting}>Sign In</button>
          <Link to="/signup"><button type="button" className="btn-ghost">Sign Up</button></Link>
        </div>
        {serverError && <div style={{ marginTop: 12, color: "var(--red)" }}>{serverError}</div>}
      </form>
    </div>
  );
}
