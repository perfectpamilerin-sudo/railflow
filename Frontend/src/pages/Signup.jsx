import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useForm } from "react-hook-form";
import { ApiError } from "../api/client.js";
import { parseValidationMessage } from "../utils/errorHelpers.js";

export default function Signup() {
  const [serverError, setServerError] = useState(null);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm();
  const navigate = useNavigate();

  const { signup } = useAuth();

  const submit = async (values) => {
    setServerError(null);
    try {
      await signup(values);
      navigate("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        const { message, fieldErrors } = parseValidationMessage(err.message);
        Object.entries(fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
        setServerError(message || "Signup failed");
      } else {
        setServerError(err.message || "Signup failed");
      }
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Create Account</h2>
      <form onSubmit={handleSubmit(submit)} style={{ maxWidth: 420, marginTop: 16 }}>
        <label>Full name</label>
        <input {...register("fullName", { required: "Full name is required", minLength: { value: 2, message: "Full name is required" } })} placeholder="Your name" />
        {errors.fullName && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.fullName.message}</div>}
        <div style={{ height: 12 }} />
        <label>Phone</label>
        <input {...register("phone", { required: "Phone is required", minLength: { value: 6, message: "Phone is required" } })} placeholder="+14155550142" />
        {errors.phone && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.phone.message}</div>}
        <div style={{ height: 12 }} />
        <label>Country</label>
        <select {...register("country", { required: "Country is required" })}> 
          <option value="US">United States</option>
          <option value="NG">Nigeria</option>
          <option value="IN">India</option>
          <option value="GB">United Kingdom</option>
        </select>
        {errors.country && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.country.message}</div>}
        <div style={{ height: 12 }} />
        <label>Email</label>
        <input {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email address" } })} placeholder="you@example.com" />
        {errors.email && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.email.message}</div>}
        <div style={{ height: 12 }} />
        <label>Password</label>
        <input type="password" {...register("password", { required: "Password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })} placeholder="Create a password" />
        {errors.password && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.password.message}</div>}
        <div style={{ height: 16 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-primary" type="submit" disabled={isSubmitting}>Sign Up</button>
          <Link to="/login"><button type="button" className="btn-ghost">Sign In</button></Link>
        </div>
        {serverError && <div style={{ marginTop: 12, color: "var(--red)" }}>{serverError}</div>}
      </form>
    </div>
  );
}
