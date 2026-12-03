import EmiCalculator from "./components/EmiCalculator.jsx";

// App — bas EMI calculator component ko render karta hai.
export default function App() {
  return (
    <div className="page">
      <header className="page__header">
        <h1>Loan EMI Calculator</h1>
        <p>Amount, interest rate aur tenure daalo — monthly EMI aur total interest paao.</p>
      </header>

      <main>
        <EmiCalculator />
      </main>

      <footer className="page__footer">
        <p>React frontend + Node (Express) backend · Credit Samadhaan assignment</p>
      </footer>
    </div>
  );
}
