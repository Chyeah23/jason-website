import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Should I Apply? — AI-Powered Company Evaluation",
  description:
    "Enter a company URL and get an instant AI-powered evaluation on whether it's worth joining. Analyzes funding, founders, culture, news, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {/* Header */}
        <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-slate-900 hover:text-blue-600 transition-colors">
              Should I Apply<span className="text-blue-600">?</span>
            </Link>
            <span className="text-xs text-slate-400 hidden sm:block">AI-powered company evaluation</span>
          </div>
        </nav>

        <main className="min-h-screen">{children}</main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white mt-20">
          <div className="max-w-4xl mx-auto px-6 py-8 text-center text-slate-400 text-sm">
            <p>&copy; {new Date().getFullYear()} shouldiapply.ai — Powered by Claude AI</p>
            <p className="mt-2 text-xs">
              Results are AI-generated and should be used as one input in your decision-making process.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
