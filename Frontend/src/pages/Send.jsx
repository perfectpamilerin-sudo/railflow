import { useState } from "react";
import { api, ApiError } from "../api/client.js";
import { Skeleton } from "../components/ui/index.js";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { parseValidationMessage } from "../utils/errorHelpers.js";

const Stepper = ({ steps, current }) => (
  <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
    {steps.map((s, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: i === current ? "var(--accent)" : "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", color: i === current ? "#fff" : "var(--text2)" }}>{i + 1}</div>
        <div style={{ color: i === current ? "var(--text1)" : "var(--text2)", fontSize: 13 }}>{s}</div>
      </div>
    ))}
  </div>
);

export default function Send() {
  const [step, setStep] = useState(0);
  const steps = ["Details", "Compare routes", "Confirm"];
  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm();
  const [serverError, setServerError] = useState(null);
  const [form, setForm] = useState({ recipient: "", amount: "", currency: "USD", recipientCountry: "US", toCurrency: "USD", payoutMethod: "stablecoin" });
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addTransfer } = useAppState();

  const handleNext = async (values) => {
    if (step === 0) {
      setForm(values);
      setLoading(true);
      try {
        const payload = {
          fromCurrency: values.currency,
          toCurrency: values.toCurrency || values.currency,
          amount: Number(values.amount),
          recipientCountry: values.recipientCountry || "US",
          payoutMethod: values.payoutMethod || "stablecoin",
        };
        const res = await api.createQuote(payload);
        setQuote(res);
      } catch (e) {
        console.error("quote", e);
        setQuote(null);
        if (e instanceof ApiError) {
          const { message, fieldErrors } = parseValidationMessage(e.message);
          Object.entries(fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
          setServerError(message || 'Quote failed');
        } else {
          setServerError(e.message || 'Quote failed');
        }
      } finally {
        setLoading(false);
        setStep(1);
      }
    } else if (step === 1) {
      setStep(2);
    }
  };

  const submitTransfer = async () => {
    if (!quote) return alert("No quote available");
    setLoading(true);
    try {
      const payload = { quoteId: quote.id, recipientId: form.recipient };
      const t = await api.createTransfer(payload);
      addTransfer(t);
      navigate(`/transfers/${t.id}`);
    } catch (err) {
      console.error("create transfer", err);
      if (err instanceof ApiError) {
        const { message, fieldErrors } = parseValidationMessage(err.message);
        Object.entries(fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
        setServerError(message || 'Transfer failed');
      } else {
        setServerError(err.message || 'Transfer failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: 8 }}>Send Money</h2>
      <Stepper steps={steps} current={step} />

      {step === 0 && (
        <div className="card">
          {serverError && <div style={{ color: "var(--red)", marginBottom: 12 }}>{serverError}</div>}
          <label>Recipient</label>
          <input {...register("recipient", { required: "Recipient is required" })} placeholder="Recipient id or email" />
          {errors.recipient && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.recipient.message}</div>}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 8, marginTop: 12 }}>
            <div>
              <label>Amount</label>
              <input {...register("amount", { required: "Amount is required", valueAsNumber: true, validate: value => (value > 0) || "Amount must be positive" }) } placeholder="Amount" />
              {errors.amount && <div style={{ color: "var(--red)", fontSize: 13 }}>{errors.amount.message}</div>}
            </div>
            <div>
              <label>Currency</label>
              <select {...register("currency", { required: true })}>
                <option value="USD">USD</option>
                <option value="NGN">NGN</option>
                <option value="INR">INR</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button className="btn-primary" onClick={handleSubmit(handleNext)} disabled={isSubmitting || loading}>{loading ? "Finding routes…" : "Compare routes"}</button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="card">
          <h3>Available routes</h3>
          {loading ? (
            <div style={{ display: "grid", gap: 8 }}>
              <Skeleton height={18} width="80%" />
              <Skeleton height={14} width="60%" />
              <Skeleton height={14} width="90%" />
            </div>
          ) : quote ? (
            <div>
              <div style={{ display: "grid", gap: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Recommended: {quote.routeName}</div>
                <div style={{ color: "var(--text2)", fontSize: 13 }}>Recipient amount: {quote.recipientAmount}</div>
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 13, marginBottom: 6 }}>Route comparison:</div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {Array.isArray(quote.routeComparison) ? quote.routeComparison.map((r) => (
                      <div key={r.id} style={{ padding: 8, borderRadius: 8, background: r.id === quote.routeId ? "rgba(0,128,128,0.08)" : "rgba(255,255,255,0.02)" }}>
                        <div style={{ fontWeight: 600 }}>{r.name} {r.id === quote.routeId ? "(recommended)" : ""}</div>
                        <div style={{ fontSize: 13, color: "var(--text2)" }}>Fee: {r.totalFee} • ETA: {r.settlementMinutes} mins • Score: {r.aiScore}</div>
                      </div>
                    )) : null}
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn-primary" onClick={() => setStep(2)}>Continue</button>
                <button className="btn-ghost" style={{ marginLeft: 8 }} onClick={() => setStep(0)}>Back</button>
              </div>
            </div>
          ) : (
            <div>No routes found. <div style={{ marginTop: 8 }}><button className="btn-ghost" onClick={() => setStep(0)}>Back</button></div></div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <h3>Confirm transfer</h3>
          <div style={{ marginTop: 8 }}>
            {serverError && <div style={{ color: "var(--red)", marginBottom: 12 }}>{serverError}</div>}
            <div>To: {form.recipient}</div>
            <div>Amount: {form.amount} {form.currency}</div>
            {quote && <div>Recipient will receive: {quote.recipientAmount} {quote.toCurrency || form.toCurrency}</div>}
            <div style={{ marginTop: 12 }}>
              <button className="btn-primary" onClick={submitTransfer} disabled={loading}>{loading ? "Submitting…" : "Submit Transfer"}</button>
              <button className="btn-ghost" style={{ marginLeft: 8 }} onClick={() => setStep(1)}>Back</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
