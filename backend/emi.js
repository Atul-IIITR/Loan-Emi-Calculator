// =============================================================
// emi.js
// All the EMI calculation logic lives here (pure functions).
// Kept separate from the server so it is easy to test and reuse.
// =============================================================

/**
 * Validates the input values.
 * @param {object} input - { amount, annualRate, tenureMonths }
 * @returns {{ valid: boolean, errors: object }}
 */
export function validateLoanInput({ amount, annualRate, tenureMonths }) {
  const errors = {};

  // --- Loan amount ---
  // Must be a number, positive, and not unreasonably large.
  if (amount === undefined || amount === null || amount === "") {
    errors.amount = "Loan amount is required";
  } else if (!Number.isFinite(Number(amount))) {
    errors.amount = "Loan amount must be a valid number";
  } else if (Number(amount) <= 0) {
    errors.amount = "Loan amount must be greater than 0";
  } else if (Number(amount) > 1_000_000_000) {
    errors.amount = "Loan amount is too large (max 100 crore)";
  }

  // --- Interest rate (annual %) ---
  // 0% is allowed (interest-free loan), but negative is not.
  if (annualRate === undefined || annualRate === null || annualRate === "") {
    errors.annualRate = "Interest rate is required";
  } else if (!Number.isFinite(Number(annualRate))) {
    errors.annualRate = "Interest rate must be a valid number";
  } else if (Number(annualRate) < 0) {
    errors.annualRate = "Interest rate cannot be negative";
  } else if (Number(annualRate) > 100) {
    errors.annualRate = "Interest rate must be less than 100%";
  }

  // --- Tenure (months) ---
  // Whole number of months, at least 1.
  if (tenureMonths === undefined || tenureMonths === null || tenureMonths === "") {
    errors.tenureMonths = "Tenure is required";
  } else if (!Number.isFinite(Number(tenureMonths))) {
    errors.tenureMonths = "Tenure must be a valid number";
  } else if (Number(tenureMonths) <= 0) {
    errors.tenureMonths = "Tenure must be greater than 0";
  } else if (!Number.isInteger(Number(tenureMonths))) {
    errors.tenureMonths = "Tenure must be a whole number of months";
  } else if (Number(tenureMonths) > 600) {
    errors.tenureMonths = "Tenure must be less than 600 months (50 years)";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Calculates EMI, total interest and total payment.
 * Formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 *   P = principal (loan amount)
 *   r = monthly interest rate = annualRate / 12 / 100
 *   n = tenure in months
 * If the rate is 0%, EMI = P / n (simple division).
 *
 * @param {object} input - { amount, annualRate, tenureMonths }
 * @returns {object} calculation result
 */
export function calculateEmi({ amount, annualRate, tenureMonths }) {
  const P = Number(amount);
  const n = Number(tenureMonths);
  const monthlyRate = Number(annualRate) / 12 / 100;

  let emi;
  if (monthlyRate === 0) {
    // Interest-free loan: simply split the principal across the months.
    emi = P / n;
  } else {
    const pow = Math.pow(1 + monthlyRate, n);
    emi = (P * monthlyRate * pow) / (pow - 1);
  }

  const totalPayment = emi * n;
  const totalInterest = totalPayment - P;

  return {
    emi: round2(emi),
    totalInterest: round2(totalInterest),
    totalPayment: round2(totalPayment),
    principal: round2(P),
    tenureMonths: n,
    annualRate: Number(annualRate),
    // Amortization schedule — the principal vs interest breakdown for each month.
    schedule: buildSchedule(P, monthlyRate, n, emi),
  };
}

/**
 * Builds the month-by-month amortization schedule.
 */
function buildSchedule(principal, monthlyRate, n, emi) {
  const schedule = [];
  let balance = principal;

  for (let month = 1; month <= n; month++) {
    const interestPart = balance * monthlyRate;
    let principalPart = emi - interestPart;

    // In the last month, adjust for any small rounding difference in the balance.
    if (month === n) {
      principalPart = balance;
    }
    balance -= principalPart;
    if (balance < 0) balance = 0;

    schedule.push({
      month,
      emi: round2(emi),
      principalPart: round2(principalPart),
      interestPart: round2(interestPart),
      balance: round2(balance),
    });
  }
  return schedule;
}

// Helper to round to 2 decimal places.
function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}
