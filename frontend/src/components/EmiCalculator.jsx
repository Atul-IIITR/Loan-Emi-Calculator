import { useState } from "react";

// =============================================================
// EmiCalculator
// Yeh component form dikhata hai, client-side validation karta hai,
// phir backend API (/api/calculate) ko call karke result dikhata hai.
// =============================================================

// Client-side validation — backend wali validation ka chhota mirror,
// taaki user ko turant feedback mile (API call se pehle).
function validate({ amount, annualRate, tenure }) {
  const errors = {};

  const amt = Number(amount);
  if (amount === "") errors.amount = "Loan amount daalo";
  else if (!Number.isFinite(amt) || amt <= 0) errors.amount = "Amount 0 se bada number ho";

  const rate = Number(annualRate);
  if (annualRate === "") errors.annualRate = "Interest rate daalo";
  else if (!Number.isFinite(rate) || rate < 0) errors.annualRate = "Rate 0 ya usse zyada ho";
  else if (rate > 100) errors.annualRate = "Rate 100% se kam ho";

  const ten = Number(tenure);
  if (tenure === "") errors.tenure = "Tenure daalo";
  else if (!Number.isFinite(ten) || ten <= 0) errors.tenure = "Tenure 0 se bada ho";
  else if (!Number.isInteger(ten)) errors.tenure = "Tenure pura number (whole) ho";

  return errors;
}

// Number ko Indian currency format (₹) mein dikhane ke liye.
const inr = (num) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);

export default function EmiCalculator() {
  // Form ki values (string mein rakhte hain taaki input control rahe).
  const [form, setForm] = useState({ amount: "", annualRate: "", tenure: "" });
  const [tenureUnit, setTenureUnit] = useState("years"); // "years" ya "months"

  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);

  // Kisi bhi field ke change hone par value update karo + us field ka error hatao.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setResult(null);

    // 1) Client-side validation
    const validationErrors = validate({
      amount: form.amount,
      annualRate: form.annualRate,
      tenure: form.tenure,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    // 2) Tenure ko mahino mein convert karo (backend months expect karta hai).
    const tenureMonths =
      tenureUnit === "years" ? Number(form.tenure) * 12 : Number(form.tenure);

    // 3) Backend API call
    try {
      setLoading(true);
      const res = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(form.amount),
          annualRate: Number(form.annualRate),
          tenureMonths,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        // Backend se aayi validation errors ko bhi dikha do.
        if (data.errors) setErrors(data.errors);
        setApiError("Calculation nahi ho payi. Inputs check karo.");
        return;
      }

      setResult(data.result);
      setShowSchedule(false);
    } catch (err) {
      setApiError("Server se connect nahi ho paaya. Kya backend chal raha hai?");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ amount: "", annualRate: "", tenure: "" });
    setTenureUnit("years");
    setErrors({});
    setResult(null);
    setApiError("");
    setShowSchedule(false);
  };

  return (
    <div className="calc">
      {/* ---------------- Form ---------------- */}
      <form className="calc__form" onSubmit={handleSubmit} noValidate>
        {/* Loan amount */}
        <div className="field">
          <label htmlFor="amount">Loan Amount (₹)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            inputMode="decimal"
            placeholder="e.g. 500000"
            value={form.amount}
            onChange={handleChange}
            className={errors.amount ? "input input--error" : "input"}
          />
          {errors.amount && <span className="error-text">{errors.amount}</span>}
        </div>

        {/* Interest rate */}
        <div className="field">
          <label htmlFor="annualRate">Interest Rate (% per year)</label>
          <input
            id="annualRate"
            name="annualRate"
            type="number"
            step="0.01"
            inputMode="decimal"
            placeholder="e.g. 9.5"
            value={form.annualRate}
            onChange={handleChange}
            className={errors.annualRate ? "input input--error" : "input"}
          />
          {errors.annualRate && <span className="error-text">{errors.annualRate}</span>}
        </div>

        {/* Tenure + unit toggle */}
        <div className="field">
          <label htmlFor="tenure">Tenure</label>
          <div className="tenure-row">
            <input
              id="tenure"
              name="tenure"
              type="number"
              inputMode="numeric"
              placeholder={tenureUnit === "years" ? "e.g. 5" : "e.g. 60"}
              value={form.tenure}
              onChange={handleChange}
              className={errors.tenure ? "input input--error" : "input"}
            />
            <div className="toggle">
              <button
                type="button"
                className={tenureUnit === "years" ? "toggle__btn toggle__btn--active" : "toggle__btn"}
                onClick={() => setTenureUnit("years")}
              >
                Years
              </button>
              <button
                type="button"
                className={tenureUnit === "months" ? "toggle__btn toggle__btn--active" : "toggle__btn"}
                onClick={() => setTenureUnit("months")}
              >
                Months
              </button>
            </div>
          </div>
          {errors.tenure && <span className="error-text">{errors.tenure}</span>}
        </div>

        <div className="calc__actions">
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? "Calculating..." : "Calculate EMI"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleReset}>
            Reset
          </button>
        </div>

        {apiError && <p className="api-error">{apiError}</p>}
      </form>

      {/* ---------------- Result ---------------- */}
      {result && (
        <div className="result">
          <div className="result__cards">
            <div className="result-card result-card--highlight">
              <span className="result-card__label">Monthly EMI</span>
              <span className="result-card__value">{inr(result.emi)}</span>
            </div>
            <div className="result-card">
              <span className="result-card__label">Total Interest</span>
              <span className="result-card__value">{inr(result.totalInterest)}</span>
            </div>
            <div className="result-card">
              <span className="result-card__label">Total Payment</span>
              <span className="result-card__value">{inr(result.totalPayment)}</span>
            </div>
          </div>

          <p className="result__meta">
            Principal {inr(result.principal)} · {result.annualRate}% per year ·{" "}
            {result.tenureMonths} months
          </p>

          {/* Amortization schedule — chhupa hua, button se khulta hai */}
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => setShowSchedule((s) => !s)}
          >
            {showSchedule ? "Hide" : "Show"} month-by-month breakdown
          </button>

          {showSchedule && (
            <div className="table-wrap">
              <table className="schedule">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>EMI</th>
                    <th>Principal</th>
                    <th>Interest</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {result.schedule.map((row) => (
                    <tr key={row.month}>
                      <td>{row.month}</td>
                      <td>{inr(row.emi)}</td>
                      <td>{inr(row.principalPart)}</td>
                      <td>{inr(row.interestPart)}</td>
                      <td>{inr(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
