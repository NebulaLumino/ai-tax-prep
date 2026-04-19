"use client";
import { useState } from "react";

export default function Home() {
  const [income, setIncome] = useState("");
  const [filingStatus, setFilingStatus] = useState("single");
  const [deductions, setDeductions] = useState("");
  const [taxYear, setTaxYear] = useState("2025");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!income || Number(income) <= 0) {
      setError("Please enter your annual income.");
      return;
    }
    setLoading(true);
    setError("");
    setResult("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: { income, filingStatus, deductions, taxYear } }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      setResult(data.result || "");
    } catch {
      setError("Failed to connect to the tax service.");
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-gray-100">
      <header className="border-b border-blue-500/20 bg-gray-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🧾</span>
          <div>
            <h1 className="text-xl font-bold text-blue-400">AI Tax Prep Checklist</h1>
            <p className="text-xs text-gray-400">Smart tax preparation powered by DeepSeek AI</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold text-white">Maximize your deductions this tax season 📋</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto mt-2">
            Enter your income and filing details to get a personalized tax prep checklist and deduction finder.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-800/60 border border-blue-500/20 rounded-2xl p-6 space-y-5">
            <h3 className="font-bold text-blue-400 text-sm uppercase tracking-wide">Your Tax Info</h3>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">💰 Annual Income ($) *</label>
              <input type="number" min="0" value={income} onChange={(e) => setIncome(e.target.value)}
                placeholder="75000"
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">📋 Filing Status</label>
              <select value={filingStatus} onChange={(e) => setFilingStatus(e.target.value)}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                {["single","married_joint","married_separate","head_household","qualifying_surviving_spouse"].map(s => (
                  <option key={s} value={s} className="bg-gray-900">{s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">📝 Deductions / Notes</label>
              <textarea value={deductions} onChange={(e) => setDeductions(e.target.value)}
                placeholder="e.g. Homeowner, 2 kids, charitable giving, student loans..."
                rows={3}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">📅 Tax Year</label>
              <select value={taxYear} onChange={(e) => setTaxYear(e.target.value)}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                {["2026","2025","2024","2023"].map(y => <option key={y} value={y} className="bg-gray-900">{y}</option>)}
              </select>
            </div>

            <button onClick={generate} disabled={loading}
              className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? <><span className="animate-spin">⚙️</span> Building your checklist...</> : <>🧾 Generate Tax Checklist</>}
            </button>

            {error && <div className="bg-red-900/30 border border-red-700 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          </div>

          <div>
            {result ? (
              <div className="bg-gray-800/60 border border-blue-500/20 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-white font-bold text-sm">🧾 Your Tax Checklist</h3>
                  <button onClick={copyResult}
                    className="text-xs text-white/90 hover:text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-all">
                    {copied ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <div className="px-6 py-5">
                  <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">{result}</pre>
                </div>
              </div>
            ) : (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-8 text-center h-full flex flex-col justify-center items-center">
                <span className="text-5xl mb-4">🧾</span>
                <p className="text-base font-medium text-gray-400">No checklist yet</p>
                <p className="text-xs text-gray-500 mt-1">Enter your income and click Generate</p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-10 pb-4">AI Tax Prep Checklist · {new Date().getFullYear()} · For educational purposes only</p>
      </div>
    </main>
  );
}
