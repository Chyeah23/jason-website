"use client";

import { useState } from "react";

interface EvaluationResult {
  companyName: string;
  oneLiner: string;
  verdict: "Strong Yes" | "Lean Yes" | "Neutral" | "Lean No" | "Strong No";
  verdictExplanation: string;
  sections: {
    title: string;
    icon: string;
    content: string;
    sentiment: "positive" | "neutral" | "negative";
  }[];
}

const verdictColors: Record<string, { bg: string; text: string; border: string }> = {
  "Strong Yes": { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  "Lean Yes": { bg: "bg-green-50", text: "text-green-600", border: "border-green-200" },
  "Neutral": { bg: "bg-yellow-50", text: "text-yellow-600", border: "border-yellow-200" },
  "Lean No": { bg: "bg-red-50", text: "text-red-600", border: "border-red-200" },
  "Strong No": { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
};

const sentimentColors: Record<string, string> = {
  positive: "border-l-green-500",
  neutral: "border-l-slate-300",
  negative: "border-l-red-400",
};

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("");

  const loadingMessages = [
    "Searching for company information...",
    "Analyzing news and press coverage...",
    "Researching founders and leadership...",
    "Checking funding and financials...",
    "Evaluating company culture and reviews...",
    "Looking at the competitive landscape...",
    "Putting it all together...",
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setResult(null);
    setError(null);

    // Cycle through loading messages
    let msgIndex = 0;
    setLoadingMessage(loadingMessages[0]);
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % loadingMessages.length;
      setLoadingMessage(loadingMessages[msgIndex]);
    }, 3000);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6">
      {/* Hero */}
      <section className="py-16 md:py-24 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
          Should you join this company?
        </h1>
        <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
          Enter a company website and get an AI-powered evaluation covering funding, founders, culture, news sentiment, and whether it&apos;s worth applying to.
        </p>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mt-10 max-w-xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. stripe.com or https://openai.com"
              className="flex-1 px-5 py-4 rounded-xl border border-slate-300 bg-white text-slate-800 placeholder:text-slate-400 text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-base whitespace-nowrap"
            >
              {loading ? "Analyzing..." : "Evaluate"}
            </button>
          </div>
        </form>

        {/* How it works */}
        {!result && !loading && (
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            {[
              { step: "1", title: "Enter a URL", desc: "Paste the company website or just type the domain name." },
              { step: "2", title: "AI researches", desc: "Claude searches the web for news, funding, founders, reviews, and more." },
              { step: "3", title: "Get your verdict", desc: "Receive a structured report with a clear recommendation." },
            ].map((item) => (
              <div key={item.step} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold mb-3">
                  {item.step}
                </div>
                <h3 className="font-semibold text-slate-800">{item.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Loading State */}
      {loading && (
        <section className="pb-16 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            </div>
            <p className="text-slate-600 font-medium">{loadingMessage}</p>
            <p className="text-slate-400 text-sm mt-2">This usually takes 15-30 seconds</p>
          </div>
        </section>
      )}

      {/* Error State */}
      {error && (
        <section className="pb-16 animate-fade-in">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-3 text-sm text-red-500 underline hover:text-red-700"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Results */}
      {result && (
        <section className="pb-16 animate-fade-in">
          {/* Company name and verdict */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900">{result.companyName}</h2>
            <p className="text-slate-500 mt-1">{result.oneLiner}</p>

            <div className={`inline-block mt-4 px-6 py-3 rounded-full border-2 ${verdictColors[result.verdict]?.bg} ${verdictColors[result.verdict]?.text} ${verdictColors[result.verdict]?.border} font-bold text-lg`}>
              {result.verdict}
            </div>
            <p className="text-slate-600 mt-3 max-w-xl mx-auto text-sm">
              {result.verdictExplanation}
            </p>
          </div>

          {/* Detail sections */}
          <div className="space-y-4">
            {result.sections.map((section, i) => (
              <div
                key={i}
                className={`bg-white border border-slate-200 rounded-xl p-6 border-l-4 ${sentimentColors[section.sentiment]}`}
              >
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <span>{section.icon}</span>
                  {section.title}
                </h3>
                <div className="text-slate-600 text-sm mt-2 leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
              </div>
            ))}
          </div>

          {/* Try another */}
          <div className="text-center mt-8">
            <button
              onClick={() => {
                setResult(null);
                setUrl("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-6 py-3 border border-slate-300 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors"
            >
              Evaluate another company
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
