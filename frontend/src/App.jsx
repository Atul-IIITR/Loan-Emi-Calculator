import EmiCalculator from "./components/EmiCalculator.jsx";

// App — simply renders the EMI calculator component.
export default function App() {
  return (
    <div className="page">
      <header className="page__header">
        <h1>Loan EMI Calculator</h1>
        <p>Enter the amount, interest rate and tenure to get your monthly EMI and total interest.</p>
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
