import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  ShieldCheck,
  Calculator,
  Layers,
  FileSpreadsheet,
  History,
  CheckCircle2,
  ArrowRight,
  Upload,
  Lock,
  ChevronRight,
  Database,
  Building2,
  BarChart3,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';

export const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-sand-50 text-sand-900 selection:bg-forest-800 selection:text-sand-50 font-sans flex flex-col">
      {/* 1. INSTITUTIONAL TOP NAVIGATION */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-sand-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-lg bg-forest-950 border border-sand-400/40 flex items-center justify-center text-sand-300 shadow-xs group-hover:bg-forest-900 transition-colors">
              <TrendingUp className="h-5 w-5 text-sand-300" />
            </div>
            <div>
              <span className="font-bold text-forest-950 text-lg tracking-tight block leading-tight font-sans">
                FinModel <span className="text-sand-600 font-light">Pro</span>
              </span>
              <span className="text-[10px] text-sand-500 tracking-wider uppercase font-semibold">
                Investment Banking SaaS
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-sand-700">
            <a href="#capabilities" className="hover:text-forest-900 transition-colors">
              Capabilities
            </a>
            <a href="#engine" className="hover:text-forest-900 transition-colors">
              Financial Engine
            </a>
            <a href="#workflow" className="hover:text-forest-900 transition-colors">
              Workflow
            </a>
            <a href="#audit" className="hover:text-forest-900 transition-colors">
              Audit & Traceability
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/dashboard')}
                className="bg-forest-900 text-sand-50 hover:bg-forest-800"
              >
                <span>Launch Workspace</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs font-semibold uppercase tracking-wider text-forest-900 hover:text-forest-950 px-3 py-2 transition-colors"
                >
                  Sign In
                </Link>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/register')}
                  className="bg-forest-900 text-sand-50 hover:bg-forest-800 shadow-sm"
                >
                  <span>Open Firm Account</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-sand-300/80 bg-gradient-to-b from-sand-100/60 to-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Institutional Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-100 border border-forest-300/60 text-forest-950 text-xs font-semibold tracking-wide uppercase mb-6 shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
            <span>Investment Banking Financial Model Generator</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-forest-950 max-w-4xl mx-auto font-sans leading-[1.15]">
            From Historical Financials to Investment-Ready Models.
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-sm sm:text-base lg:text-lg text-sand-700 max-w-2xl mx-auto leading-relaxed">
            Engineered for boutique investment banks, M&A advisory teams, and private equity analysts.
            Transform raw statements into dynamic three-statement projections, DCF valuations, and
            downloadable formula-driven Excel workbooks with absolute mathematical precision.
          </p>

          {/* Hero CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            {isAuthenticated ? (
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="w-full sm:w-auto px-8 py-3 text-sm font-semibold bg-forest-900 text-sand-50 hover:bg-forest-800 shadow-sm"
              >
                <span>Enter Workspace Dashboard</span>
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/register')}
                  className="w-full sm:w-auto px-8 py-3 text-sm font-semibold bg-forest-900 text-sand-50 hover:bg-forest-800 shadow-sm"
                >
                  <span>Start Free Analyst Trial</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/login')}
                  className="w-full sm:w-auto px-6 py-3 text-sm font-semibold bg-white border-sand-300 hover:bg-sand-100 text-sand-800"
                >
                  <span>Sign In with Demo Creds</span>
                </Button>
              </>
            )}
          </div>

          {/* Trust Guarantees */}
          <div className="mt-10 pt-8 border-t border-sand-300 max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-sand-600 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-forest-700" />
              Arbitrary-scale Decimal.js arithmetic
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-forest-700" />
              Live formula-driven ExcelJS workbooks
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-forest-700" />
              Zero silent data forcing
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-forest-700" />
              Immutable audit history trail
            </span>
          </div>

          {/* 3. HERO INTERACTIVE SPREADSHEET MOCKUP */}
          <div className="mt-12 max-w-5xl mx-auto bg-white rounded-xl border border-sand-300 shadow-xl overflow-hidden text-left">
            {/* Window Topbar */}
            <div className="px-4 py-3 bg-forest-950 text-sand-100 flex items-center justify-between border-b border-forest-900">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500/80" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                </div>
                <div className="h-4 w-px bg-forest-800 mx-1" />
                <span className="text-xs font-mono font-medium text-sand-300">
                  Apex Global Logistics Inc. — Three-Statement & DCF Valuation Model.xlsx
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-sand-400">
                <span className="px-2 py-0.5 rounded bg-forest-900 text-forest-300 border border-forest-800">
                  Assets = L + E [RECONCILED ✓]
                </span>
                <span className="px-2 py-0.5 rounded bg-sand-200 text-forest-950 font-bold">
                  WACC: 9.25%
                </span>
              </div>
            </div>

            {/* Model Preview Tabs */}
            <div className="px-4 py-2 bg-sand-100 border-b border-sand-300 flex items-center gap-2 text-xs font-medium overflow-x-auto">
              <span className="px-3 py-1 rounded bg-white text-forest-950 font-semibold border border-sand-300 shadow-2xs">
                Income Statement
              </span>
              <span className="px-3 py-1 rounded text-sand-600 hover:text-forest-950">
                Balance Sheet
              </span>
              <span className="px-3 py-1 rounded text-sand-600 hover:text-forest-950">
                Cash Flow Statement
              </span>
              <span className="px-3 py-1 rounded text-sand-600 hover:text-forest-950">
                DCF Valuation
              </span>
              <span className="px-3 py-1 rounded text-sand-600 hover:text-forest-950">
                Sensitivity Matrix
              </span>
            </div>

            {/* Financial Data Grid Preview */}
            <div className="p-4 overflow-x-auto font-mono text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-forest-900 text-forest-950 bg-sand-100/70 font-semibold">
                    <th className="p-2 font-sans">Line Item ($ in Millions)</th>
                    <th className="p-2 text-right">FY2021 (A)</th>
                    <th className="p-2 text-right">FY2022 (A)</th>
                    <th className="p-2 text-right">FY2023 (A)</th>
                    <th className="p-2 text-right text-forest-800">FY2024 (P)</th>
                    <th className="p-2 text-right text-forest-800">FY2025 (P)</th>
                    <th className="p-2 text-right text-forest-800">FY2026 (P)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200/80 text-sand-900">
                  <tr className="font-semibold hover:bg-sand-50">
                    <td className="p-2 font-sans text-forest-950">Total Revenue</td>
                    <td className="p-2 text-right">$42.50</td>
                    <td className="p-2 text-right">$48.20</td>
                    <td className="p-2 text-right">$55.40</td>
                    <td className="p-2 text-right text-forest-800">$63.71</td>
                    <td className="p-2 text-right text-forest-800">$73.27</td>
                    <td className="p-2 text-right text-forest-800">$84.26</td>
                  </tr>
                  <tr className="text-sand-600 text-[11px] hover:bg-sand-50">
                    <td className="p-2 pl-6 font-sans italic">YoY Growth %</td>
                    <td className="p-2 text-right">—</td>
                    <td className="p-2 text-right">13.4%</td>
                    <td className="p-2 text-right">14.9%</td>
                    <td className="p-2 text-right text-forest-700 font-semibold">15.0%</td>
                    <td className="p-2 text-right text-forest-700 font-semibold">15.0%</td>
                    <td className="p-2 text-right text-forest-700 font-semibold">15.0%</td>
                  </tr>
                  <tr className="hover:bg-sand-50">
                    <td className="p-2 pl-6 font-sans">Cost of Goods Sold (COGS)</td>
                    <td className="p-2 text-right">($25.50)</td>
                    <td className="p-2 text-right">($28.92)</td>
                    <td className="p-2 text-right">($32.68)</td>
                    <td className="p-2 text-right text-forest-800">($36.95)</td>
                    <td className="p-2 text-right text-forest-800">($42.50)</td>
                    <td className="p-2 text-right text-forest-800">($48.87)</td>
                  </tr>
                  <tr className="font-semibold bg-sand-100/40 border-t border-sand-300">
                    <td className="p-2 font-sans text-forest-950">Gross Profit</td>
                    <td className="p-2 text-right">$17.00</td>
                    <td className="p-2 text-right">$19.28</td>
                    <td className="p-2 text-right">$22.72</td>
                    <td className="p-2 text-right text-forest-800">$26.76</td>
                    <td className="p-2 text-right text-forest-800">$30.77</td>
                    <td className="p-2 text-right text-forest-800">$35.39</td>
                  </tr>
                  <tr className="hover:bg-sand-50 font-bold bg-forest-50/60 text-forest-950 border-t border-forest-300">
                    <td className="p-2 font-sans">EBITDA</td>
                    <td className="p-2 text-right">$8.90</td>
                    <td className="p-2 text-right">$10.60</td>
                    <td className="p-2 text-right">$12.75</td>
                    <td className="p-2 text-right text-forest-800">$15.29</td>
                    <td className="p-2 text-right text-forest-800">$17.58</td>
                    <td className="p-2 text-right text-forest-800">$20.22</td>
                  </tr>
                  <tr className="hover:bg-sand-50">
                    <td className="p-2 pl-6 font-sans">Unlevered Free Cash Flow (FCFF)</td>
                    <td className="p-2 text-right">$5.10</td>
                    <td className="p-2 text-right">$6.20</td>
                    <td className="p-2 text-right">$7.45</td>
                    <td className="p-2 text-right text-forest-800">$8.95</td>
                    <td className="p-2 text-right text-forest-800">$10.32</td>
                    <td className="p-2 text-right text-forest-800">$11.89</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Formula Status Bar */}
            <div className="px-4 py-2 bg-forest-950 text-sand-300 text-[11px] font-mono flex items-center justify-between border-t border-forest-900">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live Excel Formula Engine: =C4*(1+$G$2) • Decimal.js Exact Precision Enabled
              </span>
              <span className="text-sand-400 font-sans font-medium">
                Enterprise Value: <strong className="text-sand-100">$148.25M</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PLATFORM CAPABILITIES SECTION */}
      <section id="capabilities" className="py-20 bg-white border-b border-sand-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-xs font-bold text-forest-800 uppercase tracking-widest font-mono">
              Institutional Capabilities
            </h2>
            <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-forest-950 font-sans">
              Built for the Rigor of M&A, Private Equity, & Valuation Advisory
            </p>
            <p className="mt-3 text-xs sm:text-sm text-sand-600 leading-relaxed">
              Replace fragile manual Excel spaghetti with deterministic, auditable, and automated financial modeling.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Capability 1 */}
            <div className="bg-sand-50 rounded-xl border border-sand-300 p-6 flex flex-col justify-between hover:border-forest-700/60 transition-all">
              <div>
                <div className="h-10 w-10 rounded-lg bg-forest-900 text-sand-200 flex items-center justify-center mb-4">
                  <Layers className="h-5 w-5 text-sand-300" />
                </div>
                <h3 className="text-base font-bold text-forest-950 font-sans">
                  Three-Statement Dynamic Linking
                </h3>
                <p className="text-xs text-sand-600 mt-2 leading-relaxed">
                  Net Income automatically feeds Retained Earnings; Depreciation adds back in Operating Cash Flow;
                  CapEx updates PP&E; and ending cash reconciles the Balance Sheet. Never force balancing figures.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] font-mono text-forest-800 font-semibold flex items-center gap-1">
                <span>Assets ≡ Liabilities + Equity</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-forest-700 ml-auto" />
              </div>
            </div>

            {/* Capability 2 */}
            <div className="bg-sand-50 rounded-xl border border-sand-300 p-6 flex flex-col justify-between hover:border-forest-700/60 transition-all">
              <div>
                <div className="h-10 w-10 rounded-lg bg-forest-900 text-sand-200 flex items-center justify-center mb-4">
                  <Calculator className="h-5 w-5 text-sand-300" />
                </div>
                <h3 className="text-base font-bold text-forest-950 font-sans">
                  Institutional DCF Valuation
                </h3>
                <p className="text-xs text-sand-600 mt-2 leading-relaxed">
                  Calculate FCFF from operating profits, determine WACC via Capital Asset Pricing Model (CAPM),
                  compute Terminal Value through Perpetuity Growth & Exit Multiples, and derive Implied Share Price.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] font-mono text-forest-800 font-semibold flex items-center gap-1">
                <span>Gordon Growth + Exit Multiple</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-forest-700 ml-auto" />
              </div>
            </div>

            {/* Capability 3 */}
            <div className="bg-sand-50 rounded-xl border border-sand-300 p-6 flex flex-col justify-between hover:border-forest-700/60 transition-all">
              <div>
                <div className="h-10 w-10 rounded-lg bg-forest-900 text-sand-200 flex items-center justify-center mb-4">
                  <Upload className="h-5 w-5 text-sand-300" />
                </div>
                <h3 className="text-base font-bold text-forest-950 font-sans">
                  Financial Data Import & Mapping
                </h3>
                <p className="text-xs text-sand-600 mt-2 leading-relaxed">
                  Ingest raw client statements in `.xlsx`, `.xls`, or `.csv`. Standardize line items to GAAP/IFRS
                  taxonomies with interactive previews, unit sign validation, and mandatory human confirmation.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] font-mono text-forest-800 font-semibold flex items-center gap-1">
                <span>Multi-Sheet Parser Engine</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-forest-700 ml-auto" />
              </div>
            </div>

            {/* Capability 4 */}
            <div className="bg-sand-50 rounded-xl border border-sand-300 p-6 flex flex-col justify-between hover:border-forest-700/60 transition-all">
              <div>
                <div className="h-10 w-10 rounded-lg bg-forest-900 text-sand-200 flex items-center justify-center mb-4">
                  <FileSpreadsheet className="h-5 w-5 text-sand-300" />
                </div>
                <h3 className="text-base font-bold text-forest-950 font-sans">
                  Excel Workbook Generation
                </h3>
                <p className="text-xs text-sand-600 mt-2 leading-relaxed">
                  Generate presentation-ready, multi-worksheet `.xlsx` workbooks with live Excel formulas, freeze panes,
                  standard IB formatting (`$#,##0;($#,##0);"-"`), and formula recalculation flags.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] font-mono text-forest-800 font-semibold flex items-center gap-1">
                <span>ExcelJS Live Formulas</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-forest-700 ml-auto" />
              </div>
            </div>

            {/* Capability 5 */}
            <div className="bg-sand-50 rounded-xl border border-sand-300 p-6 flex flex-col justify-between hover:border-forest-700/60 transition-all">
              <div>
                <div className="h-10 w-10 rounded-lg bg-forest-900 text-sand-200 flex items-center justify-center mb-4">
                  <BarChart3 className="h-5 w-5 text-sand-300" />
                </div>
                <h3 className="text-base font-bold text-forest-950 font-sans">
                  Scenario & Sensitivity Matrices
                </h3>
                <p className="text-xs text-sand-600 mt-2 leading-relaxed">
                  Run Base, Bull, and Bear cases in parallel. Generate 2D sensitivity heatmaps analyzing Enterprise Value
                  variations across WACC vs. Terminal Growth Rate and Exit Multiple shifts.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] font-mono text-forest-800 font-semibold flex items-center gap-1">
                <span>Multi-Scenario Recalculation</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-forest-700 ml-auto" />
              </div>
            </div>

            {/* Capability 6 */}
            <div className="bg-sand-50 rounded-xl border border-sand-300 p-6 flex flex-col justify-between hover:border-forest-700/60 transition-all">
              <div>
                <div className="h-10 w-10 rounded-lg bg-forest-900 text-sand-200 flex items-center justify-center mb-4">
                  <History className="h-5 w-5 text-sand-300" />
                </div>
                <h3 className="text-base font-bold text-forest-950 font-sans">
                  Formula-Level Audit Trails
                </h3>
                <p className="text-xs text-sand-600 mt-2 leading-relaxed">
                  Every modified assumption, recalculated valuation, and statement mapping is stamped immutably.
                  Audit logs record user ID, timestamp, prior value, and calculation source for deal room diligence.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] font-mono text-forest-800 font-semibold flex items-center gap-1">
                <span>Immutable Version History</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-forest-700 ml-auto" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. STEP-BY-STEP INVESTMENT BANKING WORKFLOW */}
      <section id="workflow" className="py-20 bg-sand-100/50 border-b border-sand-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-xs font-bold text-forest-800 uppercase tracking-widest font-mono">
              The 4-Stage Modeling Pipeline
            </h2>
            <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-forest-950 font-sans">
              From Raw Historicals to Defensible Valuation in Minutes
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-white rounded-xl border border-sand-300 p-6 shadow-xs relative">
              <span className="text-3xl font-bold font-mono text-sand-300">01</span>
              <h3 className="text-sm font-bold text-forest-950 mt-2 font-sans">
                Upload Historicals
              </h3>
              <p className="text-xs text-sand-600 mt-1.5 leading-relaxed">
                Ingest 3 to 5 years of historical P&L, Balance Sheet, and Cash Flow files in .xlsx or .csv format.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-xl border border-sand-300 p-6 shadow-xs relative">
              <span className="text-3xl font-bold font-mono text-sand-300">02</span>
              <h3 className="text-sm font-bold text-forest-950 mt-2 font-sans">
                Map & Normalize
              </h3>
              <p className="text-xs text-sand-600 mt-1.5 leading-relaxed">
                Review automated line item classifications. Approve standardized categories with human confirmation.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-xl border border-sand-300 p-6 shadow-xs relative">
              <span className="text-3xl font-bold font-mono text-sand-300">03</span>
              <h3 className="text-sm font-bold text-forest-950 mt-2 font-sans">
                Execute Modeling Engine
              </h3>
              <p className="text-xs text-sand-600 mt-1.5 leading-relaxed">
                Calibrate growth and margin drivers. Deterministic Decimal.js engine calculates linked statements & DCF.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white rounded-xl border border-sand-300 p-6 shadow-xs relative">
              <span className="text-3xl font-bold font-mono text-sand-300">04</span>
              <h3 className="text-sm font-bold text-forest-950 mt-2 font-sans">
                Export Audit Workbook
              </h3>
              <p className="text-xs text-sand-600 mt-1.5 leading-relaxed">
                Download a fully formatted multi-sheet Excel workbook with native Excel formulas and audit stamps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION SECTION */}
      <section className="py-20 bg-forest-950 text-sand-50 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight font-sans text-sand-100">
            Ready to Build Institutional Financial Models?
          </h2>
          <p className="mt-4 text-xs sm:text-sm text-sand-300 max-w-xl mx-auto leading-relaxed">
            Eliminate formula errors, enforce strict balance sheet reconciliation, and produce
            investment-grade valuation workbooks for your firm's advisory mandates.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            {isAuthenticated ? (
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="bg-forest-800 text-sand-50 hover:bg-forest-700 border border-sand-400/30 px-8 py-3 text-sm font-semibold"
              >
                <span>Access Dashboard Now</span>
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/register')}
                  className="bg-sand-100 text-forest-950 hover:bg-white border border-sand-300 px-8 py-3 text-sm font-semibold"
                >
                  <span>Create Analyst Account</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/login')}
                  className="bg-forest-900 text-sand-200 border-forest-800 hover:bg-forest-800 px-6 py-3 text-sm font-semibold"
                >
                  <span>Sign In</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 7. INSTITUTIONAL FOOTER */}
      <footer className="bg-forest-950 border-t border-forest-900 text-sand-400 py-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-md bg-forest-900 border border-sand-400/30 flex items-center justify-center text-sand-300">
              <TrendingUp className="h-4 w-4 text-sand-300" />
            </div>
            <div>
              <span className="font-semibold text-sand-100 text-sm">FinModel Pro</span>
              <span className="text-[10px] text-sand-500 block">Investment Banking Financial Model Generator</span>
            </div>
          </div>

          <div className="flex items-center gap-6 text-[11px] font-medium text-sand-400">
            <span>Deterministic Calculation Engine</span>
            <span>•</span>
            <span>Three-Statement Modeling</span>
            <span>•</span>
            <span>DCF Valuation</span>
            <span>•</span>
            <span>ExcelJS Generation</span>
          </div>

          <div className="text-[11px] text-sand-500 font-mono">
            © {new Date().getFullYear()} FinModel Pro SaaS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
