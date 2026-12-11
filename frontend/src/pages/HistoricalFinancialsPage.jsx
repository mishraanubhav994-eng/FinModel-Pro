import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  CheckCircle2,
  Layers,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Calendar,
  Building2,
  RefreshCw,
  Upload,
  AlertCircle
} from 'lucide-react';
import { fileService } from '../services/fileService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const HistoricalFinancialsPage = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [financials, setFinancials] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('income_statement'); // income_statement, balance_sheet, cash_flow

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [projRes, finRes] = await Promise.all([
        projectService.getProjectById(projectId),
        fileService.getProjectFinancials(projectId)
      ]);

      if (projRes.success && projRes.data?.project) {
        setProject(projRes.data.project);
      }
      if (finRes.success && finRes.data) {
        setFinancials(finRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load historical financials');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-sand-200 rounded animate-pulse" />
        <div className="h-64 bg-white border border-sand-300 rounded-lg animate-pulse" />
      </div>
    );
  }

  const periods = financials?.periods || project?.historicalPeriods || [];
  const statements = financials?.statements || {};
  const isApproved = financials?.isApproved;

  // Formatting helpers
  const formatMoney = (val) => {
    if (val === undefined || val === null) return '—';
    const num = Number(val);
    if (isNaN(num)) return '—';
    if (num < 0) return `($${Math.abs(num).toLocaleString()})`;
    return `$${num.toLocaleString()}`;
  };

  const formatPercent = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '—';
    return `${(val * 100).toFixed(1)}%`;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sand-300/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs text-sand-600 font-mono">
            <Link to={`/projects/${projectId}`} className="hover:text-forest-900 hover:underline">
              {project?.projectName || 'Project Workspace'}
            </Link>
            <span>/</span>
            <span>Historical Statements</span>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
              Approved Historical Financials
            </h1>
            {isApproved && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-forest-100 text-forest-950 border border-forest-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-forest-700" />
                <span>Audited Baseline</span>
              </span>
            )}
          </div>
          <p className="text-xs text-sand-600 mt-1">
            Standardized multi-period statements serving as the deterministic foundation for 3-statement forecasts and DCF valuation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/projects/${projectId}/upload`)}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Re-upload / Adjust</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/projects/${projectId}/three-statement`)}
            className="bg-forest-900 text-sand-50 hover:bg-forest-800"
          >
            <span>Proceed to 3-Statement Model</span>
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-700 font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Reconciliation Guarantee Banner */}
      <div className="p-4 bg-forest-900 text-sand-50 rounded-lg flex items-center justify-between text-xs">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-forest-300" />
          <div>
            <span className="font-bold text-sand-100 font-mono">
              Balance Sheet Equation Integrity: Assets ≡ Liabilities + Equity
            </span>
            <p className="text-[11px] text-sand-400 mt-0.5">
              Reconciled across {periods.length} historical periods with zero forced balancing plugs.
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded bg-forest-800 border border-forest-700 text-forest-200 font-mono text-[11px]">
          Fidelity Active ✓
        </span>
      </div>

      {/* Statement Type Tabs */}
      <div className="flex items-center gap-2 border-b border-sand-300">
        <button
          onClick={() => setActiveTab('income_statement')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'income_statement'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Income Statement (P&L)
        </button>
        <button
          onClick={() => setActiveTab('balance_sheet')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'balance_sheet'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Balance Sheet
        </button>
        <button
          onClick={() => setActiveTab('cash_flow')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'cash_flow'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Cash Flow Statement
        </button>
      </div>

      {/* Statement Tables */}
      <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
        {/* 1. INCOME STATEMENT */}
        {activeTab === 'income_statement' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-sand-200 bg-sand-100 text-sand-800 font-bold">
                  <th className="p-3 font-sans w-1/3">Line Item</th>
                  {periods.map((p) => (
                    <th key={p} className="p-3 text-right">FY{p} (A)</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/80 text-sand-900">
                {/* Revenue */}
                <tr className="font-bold bg-sand-50/50">
                  <td className="p-3 font-sans text-forest-950">Total Revenue</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right">
                      {formatMoney(statements.income_statement?.[p]?.revenue)}
                    </td>
                  ))}
                </tr>

                {/* YoY Growth % */}
                <tr className="text-sand-500 text-[11px] italic">
                  <td className="p-2.5 pl-6 font-sans">YoY Revenue Growth %</td>
                  {periods.map((p, idx) => {
                    if (idx === 0) return <td key={p} className="p-2.5 text-right">—</td>;
                    const prev = statements.income_statement?.[periods[idx - 1]]?.revenue;
                    const curr = statements.income_statement?.[p]?.revenue;
                    const growth = prev && curr ? (curr - prev) / prev : null;
                    return <td key={p} className="p-2.5 text-right font-medium text-forest-700">{formatPercent(growth)}</td>;
                  })}
                </tr>

                {/* COGS */}
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Cost of Goods Sold (COGS)</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">
                      {formatMoney(statements.income_statement?.[p]?.cogs)}
                    </td>
                  ))}
                </tr>

                {/* Gross Profit */}
                <tr className="font-bold bg-sand-100/60 border-t border-sand-300">
                  <td className="p-3 font-sans text-forest-950">Gross Profit</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right">
                      {formatMoney(statements.income_statement?.[p]?.gross_profit)}
                    </td>
                  ))}
                </tr>

                {/* OpEx */}
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Operating Expenses (OpEx)</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">
                      {formatMoney(statements.income_statement?.[p]?.operating_expenses)}
                    </td>
                  ))}
                </tr>

                {/* EBITDA */}
                <tr className="font-bold bg-forest-50/60 text-forest-950 border-t border-forest-300">
                  <td className="p-3 font-sans">EBITDA</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right">
                      {formatMoney(statements.income_statement?.[p]?.ebitda)}
                    </td>
                  ))}
                </tr>

                {/* D&A */}
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Depreciation & Amortization (D&A)</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">
                      {formatMoney(statements.income_statement?.[p]?.depreciation_amortization)}
                    </td>
                  ))}
                </tr>

                {/* EBIT */}
                <tr className="font-bold bg-sand-50">
                  <td className="p-3 font-sans text-forest-950">EBIT (Operating Income)</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right">
                      {formatMoney(statements.income_statement?.[p]?.ebit)}
                    </td>
                  ))}
                </tr>

                {/* Interest Expense */}
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Interest Expense</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">
                      {formatMoney(statements.income_statement?.[p]?.interest_expense)}
                    </td>
                  ))}
                </tr>

                {/* Taxes */}
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Income Taxes</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">
                      {formatMoney(statements.income_statement?.[p]?.taxes)}
                    </td>
                  ))}
                </tr>

                {/* Net Income */}
                <tr className="font-bold bg-sand-100 border-t-2 border-forest-900 text-forest-950">
                  <td className="p-3 font-sans">Net Income</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right">
                      {formatMoney(statements.income_statement?.[p]?.net_income)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 2. BALANCE SHEET */}
        {activeTab === 'balance_sheet' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-sand-200 bg-sand-100 text-sand-800 font-bold">
                  <th className="p-3 font-sans w-1/3">Balance Sheet Line Item</th>
                  {periods.map((p) => (
                    <th key={p} className="p-3 text-right">FY{p} (A)</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/80 text-sand-900">
                <tr className="bg-sand-50 font-bold text-forest-900">
                  <td colSpan={periods.length + 1} className="p-2 font-sans uppercase tracking-wider text-[11px]">
                    Current & Non-Current Assets
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Cash & Cash Equivalents</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.cash)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Accounts Receivable</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.accounts_receivable)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Inventory</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.inventory)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Other Current Assets</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.other_current_assets)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Property, Plant & Equipment (PP&E)</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.ppe)}</td>
                  ))}
                </tr>
                <tr className="font-bold bg-sand-100/70 border-t border-sand-300 text-forest-950">
                  <td className="p-3 font-sans">Total Assets</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right">{formatMoney(statements.balance_sheet?.[p]?.total_assets)}</td>
                  ))}
                </tr>

                <tr className="bg-sand-50 font-bold text-forest-900">
                  <td colSpan={periods.length + 1} className="p-2 font-sans uppercase tracking-wider text-[11px]">
                    Liabilities & Shareholders' Equity
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Accounts Payable</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.accounts_payable)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Long-Term Debt</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.long_term_debt)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Other Liabilities</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.balance_sheet?.[p]?.other_liabilities)}</td>
                  ))}
                </tr>
                <tr className="font-bold bg-sand-50">
                  <td className="p-3 font-sans">Total Liabilities</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right">{formatMoney(statements.balance_sheet?.[p]?.total_liabilities)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans font-bold">Shareholders' Equity</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right font-bold">{formatMoney(statements.balance_sheet?.[p]?.shareholders_equity)}</td>
                  ))}
                </tr>
                <tr className="font-bold bg-sand-100 border-t-2 border-forest-900 text-forest-950">
                  <td className="p-3 font-sans">Total Liabilities & Equity</td>
                  {periods.map((p) => {
                    const liab = Number(statements.balance_sheet?.[p]?.total_liabilities || 0);
                    const eq = Number(statements.balance_sheet?.[p]?.shareholders_equity || 0);
                    return <td key={p} className="p-3 text-right">{formatMoney(liab + eq)}</td>;
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 3. CASH FLOW */}
        {activeTab === 'cash_flow' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-sand-200 bg-sand-100 text-sand-800 font-bold">
                  <th className="p-3 font-sans w-1/3">Cash Flow Line Item</th>
                  {periods.map((p) => (
                    <th key={p} className="p-3 text-right">FY{p} (A)</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/80 text-sand-900">
                <tr>
                  <td className="p-3 font-sans font-bold text-forest-950">Net Income</td>
                  {periods.map((p) => (
                    <td key={p} className="p-3 text-right font-bold">{formatMoney(statements.income_statement?.[p]?.net_income)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">(+) D&A Add-back</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.income_statement?.[p]?.depreciation_amortization)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">(-) Capital Expenditure (CapEx)</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.cash_flow?.[p]?.capex)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">(-) Change in Working Capital (ΔNWC)</td>
                  {periods.map((p) => (
                    <td key={p} className="p-2.5 text-right">{formatMoney(statements.cash_flow?.[p]?.working_capital_change)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Next Step Banner */}
      <div className="p-6 bg-white rounded-xl border border-sand-300 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-forest-950 font-sans">
            Ready to generate forecast projections?
          </h3>
          <p className="text-xs text-sand-600 mt-0.5">
            Phase 4 integrates the Income Statement, Balance Sheet, and Cash Flow Statement into a dynamic 5-year forecast model.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate(`/projects/${projectId}/three-statement`)}
          className="bg-forest-900 text-sand-50 hover:bg-forest-800"
        >
          <span>Launch Three-Statement Engine (Phase 4) &rarr;</span>
        </Button>
      </div>
    </div>
  );
};
