// =============================================================
// server.js
// Express server — exposes the API that calculates the EMI.
// The React frontend calls this API.
// =============================================================

import express from "express";
import cors from "cors";
import { validateLoanInput, calculateEmi } from "./emi.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // So the frontend (on a different port) can make requests.
app.use(express.json()); // To parse JSON request bodies.

// Health check — to verify whether the server is alive.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "EMI backend is running 🚀" });
});

// Main API — calculates the EMI.
// POST /api/calculate  body: { amount, annualRate, tenureMonths }
app.post("/api/calculate", (req, res) => {
  const { amount, annualRate, tenureMonths } = req.body ?? {};

  // Server-side validation first (in addition to the frontend's, for safety).
  const { valid, errors } = validateLoanInput({ amount, annualRate, tenureMonths });
  if (!valid) {
    return res.status(400).json({ success: false, errors });
  }

  // Validation passed — now calculate.
  const result = calculateEmi({ amount, annualRate, tenureMonths });
  res.json({ success: true, result });
});

// Start the server
app.listen(PORT, () => {
  console.log(`✅ EMI backend is running at http://localhost:${PORT}`);
});
