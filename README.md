# Loan EMI Calculator 💰

A small **full-stack Loan EMI Calculator** — built with a **React** frontend and a **Node (Express)** backend.
The user enters the loan amount, interest rate and tenure, and gets the **monthly EMI** plus the **total interest**.

> Built for the Credit Samadhaan assignment (Stage 2).
> The role is **Backend Developer**, so the EMI calculation and validation are done on the **Node backend**, and the React frontend talks to it over an API.

---

## ✨ Features

- **3 inputs**: Loan Amount, Interest Rate (% per year), Tenure (Years or Months — via a toggle).
- **Validation in two places**:
  - Client-side (React) — for instant feedback.
  - Server-side (Node) — the real, trusted validation.
- **Output**: Monthly EMI, Total Interest, Total Payment.
- **Bonus**: Month-by-month amortization breakdown (principal vs interest vs balance).
- Indian currency format (₹) and a responsive, polished UI.

---

## 🧮 EMI Formula

```
EMI = [ P × r × (1 + r)^n ] / [ (1 + r)^n − 1 ]

P = Principal (loan amount)
r = Monthly interest rate = (annual rate / 12 / 100)
n = Tenure in months
```

If the interest rate is **0%**, then `EMI = P / n`.

---

## 🗂️ Project Structure

```
loan-emi-calculator/
├── backend/
│   ├── emi.js        # All EMI calculation + validation logic (pure functions)
│   ├── server.js     # Express server + /api/calculate route
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/EmiCalculator.jsx  # Main calculator component
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js   # Proxies /api to the backend
│   └── package.json
└── README.md
```

---

## 🚀 How to Run (Run Locally)

You need two terminals — one for the backend and one for the frontend.

### 1) Backend (Node + Express) — port 5000

```bash
cd backend
npm install
npm start
```

Health check: http://localhost:5000/api/health

### 2) Frontend (React + Vite) — port 5173

```bash
cd frontend
npm install
npm run dev
```

Now open in your browser: **http://localhost:5173**

> The Vite dev server automatically forwards `/api` requests to the backend (`localhost:5000`), so no separate CORS setup is needed.

---

## 🔌 API

### `POST /api/calculate`

**Request body:**

```json
{
  "amount": 500000,
  "annualRate": 9.5,
  "tenureMonths": 60
}
```

**Success response:**

```json
{
  "success": true,
  "result": {
    "emi": 10500.93,
    "totalInterest": 130055.84,
    "totalPayment": 630055.84,
    "principal": 500000,
    "tenureMonths": 60,
    "annualRate": 9.5,
    "schedule": [ { "month": 1, "emi": 10500.93, "principalPart": 6542.6, "interestPart": 3958.33, "balance": 493457.4 }, "..." ]
  }
}
```

**When validation fails (HTTP 400):**

```json
{
  "success": false,
  "errors": { "amount": "Loan amount must be greater than 0" }
}
```

---

## ✅ Validation Rules

| Field          | Rule                                              |
|----------------|---------------------------------------------------|
| Loan Amount    | Positive number, max 100 crore                    |
| Interest Rate  | 0–100 (%), negatives not allowed                  |
| Tenure         | Whole number, > 0, max 600 months (50 years)      |

---

## 🛠️ Tech Stack

- **Frontend:** React 18 + Vite
- **Backend:** Node.js + Express
- **Styling:** Plain CSS (no UI library)

---

## 📝 Notes

- The calculation logic lives in `backend/emi.js` as pure functions, so it is easy to test and reuse.
- The EMI calculation happens on the backend (in line with the backend role); the frontend only handles the UI and quick validation.
