// =============================================================
// emi.js
// EMI calculation ka pura logic yahan hai (pure functions).
// Isko server se alag isliye rakha taaki test/reuse aasaan ho.
// =============================================================

/**
 * Input values ko validate karta hai.
 * @param {object} input - { amount, annualRate, tenureMonths }
 * @returns {{ valid: boolean, errors: object }}
 */
export function validateLoanInput({ amount, annualRate, tenureMonths }) {
  const errors = {};

  // --- Loan amount ---
  // Number hona chahiye, positive ho, aur bahut bada na ho.
  if (amount === undefined || amount === null || amount === "") {
    errors.amount = "Loan amount zaroori hai";
  } else if (!Number.isFinite(Number(amount))) {
    errors.amount = "Loan amount ek valid number hona chahiye";
  } else if (Number(amount) <= 0) {
    errors.amount = "Loan amount 0 se bada hona chahiye";
  } else if (Number(amount) > 1_000_000_000) {
    errors.amount = "Loan amount bahut zyada hai (max 100 crore)";
  }

  // --- Interest rate (annual %) ---
  // 0% allowed hai (interest-free loan), par negative nahi.
  if (annualRate === undefined || annualRate === null || annualRate === "") {
    errors.annualRate = "Interest rate zaroori hai";
  } else if (!Number.isFinite(Number(annualRate))) {
    errors.annualRate = "Interest rate ek valid number hona chahiye";
  } else if (Number(annualRate) < 0) {
    errors.annualRate = "Interest rate negative nahi ho sakti";
  } else if (Number(annualRate) > 100) {
    errors.annualRate = "Interest rate 100% se kam honi chahiye";
  }

  // --- Tenure (months) ---
  // Whole number mahine, kam se kam 1.
  if (tenureMonths === undefined || tenureMonths === null || tenureMonths === "") {
    errors.tenureMonths = "Tenure zaroori hai";
  } else if (!Number.isFinite(Number(tenureMonths))) {
    errors.tenureMonths = "Tenure ek valid number hona chahiye";
  } else if (Number(tenureMonths) <= 0) {
    errors.tenureMonths = "Tenure 0 se bada hona chahiye";
  } else if (!Number.isInteger(Number(tenureMonths))) {
    errors.tenureMonths = "Tenure pure mahine (whole number) mein hona chahiye";
  } else if (Number(tenureMonths) > 600) {
    errors.tenureMonths = "Tenure 600 mahine (50 saal) se kam hona chahiye";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * EMI, total interest aur total payment calculate karta hai.
 * Formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 *   P = principal (loan amount)
 *   r = monthly interest rate = annualRate / 12 / 100
 *   n = tenure in months
 * Agar rate 0% hai to EMI = P / n (simple division).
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
    // Interest-free loan: seedha principal ko mahino mein baant do.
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
    // Amortization schedule — har mahine principal vs interest ka breakdown.
    schedule: buildSchedule(P, monthlyRate, n, emi),
  };
}

/**
 * Month-by-month amortization schedule banata hai.
 */
function buildSchedule(principal, monthlyRate, n, emi) {
  const schedule = [];
  let balance = principal;

  for (let month = 1; month <= n; month++) {
    const interestPart = balance * monthlyRate;
    let principalPart = emi - interestPart;

    // Aakhri mahine mein chhoti rounding ki wajah se balance adjust kar dete hain.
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

// 2 decimal places tak round karne ka helper.
function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}
