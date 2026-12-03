// =============================================================
// server.js
// Express server — EMI calculate karne ki API deta hai.
// Frontend (React) isi API ko call karta hai.
// =============================================================

import express from "express";
import cors from "cors";
import { validateLoanInput, calculateEmi } from "./emi.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Frontend (dusre port se) request kar sake iske liye.
app.use(express.json()); // JSON body parse karne ke liye.

// Health check — server zinda hai ya nahi check karne ke liye.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "EMI backend chal raha hai 🚀" });
});

// Main API — EMI calculate karti hai.
// POST /api/calculate  body: { amount, annualRate, tenureMonths }
app.post("/api/calculate", (req, res) => {
  const { amount, annualRate, tenureMonths } = req.body ?? {};

  // Pehle server-side validation (frontend ki validation ke alaawa, safety ke liye).
  const { valid, errors } = validateLoanInput({ amount, annualRate, tenureMonths });
  if (!valid) {
    return res.status(400).json({ success: false, errors });
  }

  // Validation pass — ab calculate karo.
  const result = calculateEmi({ amount, annualRate, tenureMonths });
  res.json({ success: true, result });
});

// Server start
app.listen(PORT, () => {
  console.log(`✅ EMI backend http://localhost:${PORT} par chal raha hai`);
});
