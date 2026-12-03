# Loan EMI Calculator 💰

Ek chhota **full-stack Loan EMI Calculator** — **React** frontend aur **Node (Express)** backend ke saath.
User loan amount, interest rate aur tenure daalta hai, aur use **monthly EMI** + **total interest** mil jaata hai.

> Credit Samadhaan assignment (Stage 2) ke liye banaya gaya.
> Role **Backend Developer** hai, isliye EMI ki calculation aur validation **Node backend** par ki gayi hai, aur React frontend usse API se baat karta hai.

---

## ✨ Features

- **3 inputs**: Loan Amount, Interest Rate (% per year), Tenure (Years ya Months — toggle se).
- **Do jagah validation**:
  - Client-side (React) — turant feedback ke liye.
  - Server-side (Node) — asli/bharosemand validation.
- **Output**: Monthly EMI, Total Interest, Total Payment.
- **Bonus**: Month-by-month amortization breakdown (principal vs interest vs balance).
- Indian currency format (₹) aur responsive, polished UI.

---

## 🧮 EMI Formula

```
EMI = [ P × r × (1 + r)^n ] / [ (1 + r)^n − 1 ]

P = Principal (loan amount)
r = Monthly interest rate = (annual rate / 12 / 100)
n = Tenure in months
```

Agar interest rate **0%** hai, to `EMI = P / n`.

---

## 🗂️ Project Structure

```
loan-emi-calculator/
├── backend/
│   ├── emi.js        # EMI calculation + validation ka pura logic (pure functions)
│   ├── server.js     # Express server + /api/calculate route
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/EmiCalculator.jsx  # Main calculator component
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js   # /api ko backend par proxy karta hai
│   └── package.json
└── README.md
```

---

## 🚀 Kaise Chalayein (Run Locally)

Do terminal chahiye — ek backend ke liye, ek frontend ke liye.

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

Ab browser mein kholo: **http://localhost:5173**

> Vite dev server `/api` wali requests ko apne aap backend (`localhost:5000`) par bhej deta hai, isliye alag se CORS setup ki zaroorat nahi.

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
    "emi": 10505.08,
    "totalInterest": 130304.8,
    "totalPayment": 630304.8,
    "principal": 500000,
    "tenureMonths": 60,
    "annualRate": 9.5,
    "schedule": [ { "month": 1, "emi": 10505.08, "principalPart": 6546.75, "interestPart": 3958.33, "balance": 493453.25 }, "..." ]
  }
}
```

**Validation fail hone par (HTTP 400):**

```json
{
  "success": false,
  "errors": { "amount": "Loan amount 0 se bada hona chahiye" }
}
```

---

## ✅ Validation Rules

| Field          | Rule                                              |
|----------------|---------------------------------------------------|
| Loan Amount    | Positive number, max 100 crore                    |
| Interest Rate  | 0–100 (%), negative allowed nahi                  |
| Tenure         | Whole number, > 0, max 600 months (50 saal)       |

---

## 🛠️ Tech Stack

- **Frontend:** React 18 + Vite
- **Backend:** Node.js + Express
- **Styling:** Plain CSS (koi UI library nahi)

---

## 📝 Notes

- Calculation ka logic `backend/emi.js` mein pure functions ke roop mein hai, taaki test/reuse aasaan rahe.
- EMI calculation backend par hoti hai (backend role ke hisaab se), frontend sirf UI aur quick validation sambhalta hai.
