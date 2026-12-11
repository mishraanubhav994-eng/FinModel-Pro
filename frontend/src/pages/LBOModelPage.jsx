import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  TrendingUp,
  Percent,
  Sliders,
  DollarSign,
  Layers,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  FileSpreadsheet,
  Building2,
  Calendar,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Scale,
  PieChart,
  BarChart3
} from 'lucide-react';
import { lboService } from '../services/lboService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';

export const LBOModelPage = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [lboData, setLboData] = useState(null);
  const [scenario, setScenario] = useState('base');
  const [activeTab, setActiveTab] = useState('summary'); // 'summary', 'schedule', 'sensitivity'
  const [isDriversOpen, setIsDriversOpen] = useState(true);

  // Calibration Form State
  const [drivers, setDrivers] = useState({
    entryMultiple: 10.0,
    seniorDebtMultiple: 4.0,
    subDebtMultiple: 1.5,
    seniorDebtInterestRate: 0.065,
    subDebtInterestRate: 0.095,
    exitMultiple: 10.0,
    holdingPeriodYears: 5,
    revenueGrowthRate: 0.10,
    ebitdaMargin: 0.24,
    cashSweepPercent: 0.80
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    fetchData();
  }, [projectId, scenario]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [projRes, lboRes] = await Promise.all([
        projectService.getProjectById(projectId),
        lboService.getLBO(projectId, scenario)
      ]);

      if (projRes.success && projRes.data?.project) {
        setProject(projRes.data.project);
      }
      if (lboRes.success && lboRes.data?.lbo) {
        setLboData(lboRes.data.lbo);
        const tx = lboRes.data.lbo.transactionSummary;
        const ret = lboRes.data.lbo.returnsSummary;
        if (tx && ret) {
          setDrivers((prev) => ({
            ...prev,
            entryMultiple: tx.entryMultiple || prev.entryMultiple,
            seniorDebtMultiple: tx.seniorDebtLeverage || prev.seniorDebtMultiple,
            exitMultiple: ret.exitMultiple || prev.exitMultiple
          }));
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load LBO buyout model');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecalculate = async (e) => {
    e?.preventDefault();
    try {
      setIsRecalculating(true);
      setError(null);
      setSuccessMsg(null);

      const res = await lboService.generateLBO(projectId, {
        scenario,
        ...drivers
      });

      if (res.success && res.data?.lbo) {
        setLboData(res.data.lbo);
        setSuccessMsg('LBO buyout model recalculated and committed to audit trail');
        setTimeout(() => setSuccessMsg(null), 5000);
      }
    } catch (err) {
      setError(err.message || 'Failed to recalculate LBO model');
    } finally {
      setIsRecalculating(false);
    }
  };

  const company = project?.companyId || {};
  const tx = lboData?.transactionSummary || {};
  const ret = lboData?.returnsSummary || {};
  const schedule = lboData?.debtSchedule || [];
  const sens = lboData?.sensitivity || {};

  const formatCurrency = (val) => {
    if (val === undefined || val === null) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: project?.baseCurrency || 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-72 bg-sand-200 rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="h-24 bg-white border border-sand-300 rounded-lg" />
          <div className="h-24 bg-white border border-sand-300 rounded-lg" />
          <div className="h-24 bg-white border border-sand-300 rounded-lg" />
          <div className="h-24 bg-white border border-sand-300 rounded-lg" />
        </div>
        <div className="h-96 bg-white border border-sand-300 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-sand-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1">
            <Link to={`/projects/${projectId}`} className="hover:text-forest-900 transition-colors">
              {project?.projectName || 'Project'}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-sand-400" />
            <span className="text-forest-900 font-bold">LBO Modeling & Returns Engine</span>
          </div>
          <h1 className="text-2xl font-bold text-forest-950 font-sans flex items-center gap-2.5">
            <Scale className="h-6 w-6 text-forest-700" />
            <span>Leveraged Buyout (LBO) Model</span>
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Institutional buyout returns, debt paydown schedule, cash sweep, and entry vs. exit sensitivity.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg bg-sand-100 p-1 border border-sand-300">
            {['base', 'bull', 'bear'].map((sc) => (
              <button
                key={sc}
                onClick={() => setScenario(sc)}
                className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-all ${
                  scenario === sc
                    ? 'bg-forest-900 text-sand-50 shadow-xs'
                    : 'text-sand-600 hover:text-forest-900'
                }`}
              >
                {sc} Case
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/projects/${projectId}/export`)}
          >
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
            <span>Export Model</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={fetchData}
            title="Refresh LBO Data"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="xs" onClick={() => setError(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <Button variant="outline" size="xs" onClick={() => setSuccessMsg(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Core LBO Returns KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* MoIC */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            Projected MoIC
          </span>
          <p className="text-2xl font-bold font-mono text-forest-950 mt-1">
            {ret.moic ? `${ret.moic}x` : '—'}
          </p>
          <span className="text-[10px] text-sand-500 mt-1 block">
            Multiple on Invested Capital ({ret.exitYear || 5}Y Hold)
          </span>
        </div>

        {/* IRR */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            Internal Rate of Return (IRR)
          </span>
          <p className="text-2xl font-bold font-mono text-emerald-700 mt-1">
            {ret.irr ? `${ret.irr}%` : '—'}
          </p>
          <span className="text-[10px] text-sand-500 mt-1 block">
            Annualized Sponsor Compound Return
          </span>
        </div>

        {/* Ending Equity */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            Ending Equity Value
          </span>
          <p className="text-xl font-bold font-mono text-forest-950 mt-1">
            {formatCurrency(ret.endingEquityValue)}
          </p>
          <span className="text-[10px] text-sand-500 mt-1 block">
            Initial Equity: {formatCurrency(ret.initialSponsorEquity)}
          </span>
        </div>

        {/* Debt Paydown */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            Total Debt Paid Down
          </span>
          <p className="text-xl font-bold font-mono text-purple-900 mt-1">
            {formatCurrency(ret.debtPaidDown)}
          </p>
          <span className="text-[10px] text-sand-500 mt-1 block">
            Via Operations & Cash Sweep
          </span>
        </div>
      </div>

      {/* Collapsible Drivers Calibration Drawer */}
      <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
        <button
          onClick={() => setIsDriversOpen(!isDriversOpen)}
          className="w-full px-5 py-3.5 bg-sand-50 hover:bg-sand-100/70 border-b border-sand-200 flex items-center justify-between text-left transition-colors"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-forest-950 uppercase tracking-wider">
            <Sliders className="h-4 w-4 text-forest-700" />
            <span>Transaction Parameters & Capital Structure Drivers</span>
          </div>
          {isDriversOpen ? (
            <ChevronUp className="h-4 w-4 text-sand-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-sand-500" />
          )}
        </button>

        {isDriversOpen && (
          <form onSubmit={handleRecalculate} className="p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-sand-700 uppercase tracking-wider mb-1">
                  Entry EV/EBITDA
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={drivers.entryMultiple}
                  onChange={(e) => setDrivers({ ...drivers, entryMultiple: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs font-mono bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-sand-700 uppercase tracking-wider mb-1">
                  Senior Debt Multiple
                </label>
                <input
                  type="number"
                  step="0.25"
                  value={drivers.seniorDebtMultiple}
                  onChange={(e) => setDrivers({ ...drivers, seniorDebtMultiple: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs font-mono bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-sand-700 uppercase tracking-wider mb-1">
                  Sub Debt Multiple
                </label>
                <input
                  type="number"
                  step="0.25"
                  value={drivers.subDebtMultiple}
                  onChange={(e) => setDrivers({ ...drivers, subDebtMultiple: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs font-mono bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-sand-700 uppercase tracking-wider mb-1">
                  Senior Coupon (%)
                </label>
                <input
                  type="number"
                  step="0.005"
                  value={drivers.seniorDebtInterestRate}
                  onChange={(e) => setDrivers({ ...drivers, seniorDebtInterestRate: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs font-mono bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-sand-700 uppercase tracking-wider mb-1">
                  Exit EV/EBITDA
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={drivers.exitMultiple}
                  onChange={(e) => setDrivers({ ...drivers, exitMultiple: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs font-mono bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 focus:border-forest-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-sand-200">
              <span className="text-[11px] text-sand-500 font-mono">
                Total Initial Leverage: {(drivers.seniorDebtMultiple + drivers.subDebtMultiple).toFixed(1)}x EBITDA
              </span>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                disabled={isRecalculating}
              >
                {isRecalculating ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin mr-1" />
                    <span>Recalculating LBO...</span>
                  </>
                ) : (
                  <span>Recalculate Buyout Returns</span>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-sand-300">
        <button
          onClick={() => setActiveTab('summary')}
          className={`pb-2.5 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'summary'
              ? 'border-forest-900 text-forest-950'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Sources, Uses & Returns Waterfall
        </button>
        <button
          onClick={() => setActiveTab('schedule')}
          className={`pb-2.5 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'schedule'
              ? 'border-forest-900 text-forest-950'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          5-Year Debt Paydown Schedule
        </button>
        <button
          onClick={() => setActiveTab('sensitivity')}
          className={`pb-2.5 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'sensitivity'
              ? 'border-forest-900 text-forest-950'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          2D Sensitivity Heatmap (Entry vs. Exit)
        </button>
      </div>

      {/* Tab 1: Sources & Uses and Returns Waterfall */}
      {activeTab === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sources & Uses */}
          <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-forest-950 border-b border-sand-200 pb-2">
              Sources & Uses of Funds ($)
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-sand-600 uppercase tracking-wider mb-2">Sources</h4>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-sand-100">
                    <span className="text-sand-700">Senior Term Loan ({tx.seniorDebtLeverage}x EBITDA)</span>
                    <span className="font-mono font-semibold text-sand-900">{formatCurrency(tx.seniorDebt)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-sand-100">
                    <span className="text-sand-700">Subordinated Notes ({tx.totalLeverage - tx.seniorDebtLeverage}x EBITDA)</span>
                    <span className="font-mono font-semibold text-sand-900">{formatCurrency(tx.subordinatedDebt)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-sand-100">
                    <span className="text-sand-700">Sponsor Equity Contribution ({tx.equityContributionPercent}%)</span>
                    <span className="font-mono font-semibold text-forest-900">{formatCurrency(tx.sponsorEquity)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 font-bold bg-sand-50 px-2 rounded">
                    <span>Total Sources of Funds</span>
                    <span className="font-mono">{formatCurrency(tx.totalUses)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-sand-600 uppercase tracking-wider mb-2">Uses</h4>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-sand-100">
                    <span className="text-sand-700">Enterprise Value Purchase Price ({tx.entryMultiple}x)</span>
                    <span className="font-mono font-semibold text-sand-900">{formatCurrency(tx.enterpriseValue)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-sand-100">
                    <span className="text-sand-700">Debt Financing Fees (2.0%)</span>
                    <span className="font-mono text-sand-600">{formatCurrency(tx.financingFees)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-sand-100">
                    <span className="text-sand-700">Advisory, Legal & Transaction Fees (1.5%)</span>
                    <span className="font-mono text-sand-600">{formatCurrency(tx.transactionFees)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 font-bold bg-sand-50 px-2 rounded">
                    <span>Total Uses of Funds</span>
                    <span className="font-mono">{formatCurrency(tx.totalUses)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Returns Waterfall */}
          <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-forest-950 border-b border-sand-200 pb-2">
              Exit Valuation & Returns Waterfall ({ret.exitYear || 5}Y)
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-sand-100">
                <span className="text-sand-700">Exit Year EBITDA</span>
                <span className="font-mono font-semibold text-sand-900">{formatCurrency(ret.exitEbitda)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-sand-100">
                <span className="text-sand-700">(×) Exit EV/EBITDA Multiple</span>
                <span className="font-mono font-semibold text-sand-900">{ret.exitMultiple}x</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-sand-200 font-bold bg-sand-50 px-2 rounded">
                <span>Exit Enterprise Value (EV)</span>
                <span className="font-mono text-forest-950">{formatCurrency(ret.exitEnterpriseValue)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-sand-100">
                <span className="text-sand-700">(-) Ending Total Outstanding Debt</span>
                <span className="font-mono text-rose-700">{formatCurrency(ret.totalEndingDebt)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-sand-100">
                <span className="text-sand-700">(+) Ending Cash & Equivalents</span>
                <span className="font-mono text-sand-900">{formatCurrency(ret.endingCash)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-sand-100 font-semibold">
                <span className="text-sand-800">Ending Net Debt</span>
                <span className="font-mono">{formatCurrency(ret.endingNetDebt)}</span>
              </div>
              <div className="flex justify-between py-2 border-b-2 border-forest-900 font-bold text-sm bg-forest-50 px-2 rounded">
                <span className="text-forest-950">Implied Ending Equity Value</span>
                <span className="font-mono text-forest-950">{formatCurrency(ret.endingEquityValue)}</span>
              </div>
              <div className="flex justify-between py-1.5 pt-3">
                <span className="text-sand-700">Initial Sponsor Equity Invested</span>
                <span className="font-mono font-semibold">{formatCurrency(ret.initialSponsorEquity)}</span>
              </div>
              <div className="flex justify-between py-1.5 font-bold text-emerald-800">
                <span>Multiple on Invested Capital (MoIC)</span>
                <span className="font-mono text-base">{ret.moic}x</span>
              </div>
              <div className="flex justify-between py-1.5 font-bold text-emerald-800">
                <span>Internal Rate of Return (IRR)</span>
                <span className="font-mono text-base">{ret.irr}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 5-Year Debt Paydown Schedule */}
      {activeTab === 'schedule' && (
        <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-sand-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-forest-950">
              Free Cash Flow Available for Debt Service (CFADS) & Debt Paydown Schedule
            </h3>
            <span className="text-xs font-mono text-sand-500 bg-sand-100 px-2.5 py-0.5 rounded">
              80% Cash Sweep Enforced
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sand-100/70 border-b border-sand-200 text-sand-700 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-4">Line Item (USD)</th>
                  {schedule.map((s) => (
                    <th key={s.year} className="py-2.5 px-4 text-right">Year {s.year}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                <tr>
                  <td className="py-2 px-4 font-semibold text-sand-900">Revenue</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono">{formatCurrency(s.revenue)}</td>
                  ))}
                </tr>
                <tr className="bg-sand-50/50">
                  <td className="py-2 px-4 font-bold text-forest-900">EBITDA</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono font-bold text-forest-900">{formatCurrency(s.ebitda)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-4 text-sand-700">(-) CapEx</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono text-sand-600">{formatCurrency(s.capex)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-4 text-sand-700">(-) Total Debt Interest</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono text-sand-600">{formatCurrency(s.totalInterest)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-4 text-sand-700">(-) Income Taxes</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono text-sand-600">{formatCurrency(s.taxes)}</td>
                  ))}
                </tr>
                <tr className="font-semibold bg-forest-50/50">
                  <td className="py-2.5 px-4 text-forest-950">CFADS (Cash Flow Available for Debt Service)</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2.5 px-4 text-right font-mono font-bold text-forest-950">{formatCurrency(s.cfads)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-4 text-sand-700">(-) Mandatory Senior Amortization (5%)</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono">{formatCurrency(s.mandatoryAmortization)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-4 text-sand-700">(-) Optional Cash Sweep Prepayment</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono text-purple-900">{formatCurrency(s.optionalPrepayment)}</td>
                  ))}
                </tr>
                <tr className="bg-sand-100/50 font-bold">
                  <td className="py-2 px-4 text-sand-900">Total Senior Debt Paid Down</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono">{formatCurrency(s.totalPrincipalPaid)}</td>
                  ))}
                </tr>
                <tr className="border-t-2 border-sand-300 font-bold bg-sand-50">
                  <td className="py-2.5 px-4 text-forest-950">Ending Total Debt Remaining</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2.5 px-4 text-right font-mono text-forest-950">{formatCurrency(s.totalEndingDebt)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-4 text-sand-600">Ending Cash Balance</td>
                  {schedule.map((s) => (
                    <td key={s.year} className="py-2 px-4 text-right font-mono text-sand-600">{formatCurrency(s.endingCash)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: 2D Sensitivity Heatmap */}
      {activeTab === 'sensitivity' && sens.entrySteps && (
        <div className="bg-white rounded-lg border border-sand-300 p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-forest-950">
              Two-Dimensional Returns Sensitivity Heatmap: Entry vs. Exit Multiple
            </h3>
            <p className="text-xs text-sand-600 mt-0.5">
              Projected 5-Year IRR (%) under varying entry multiples (rows) and exit multiples (columns).
            </p>
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-center text-xs">
              <thead>
                <tr>
                  <th className="py-2 px-3 bg-forest-900 text-sand-50 font-bold rounded-tl">
                    Entry \ Exit
                  </th>
                  {sens.exitSteps.map((exM) => (
                    <th key={exM} className="py-2 px-3 bg-forest-900 text-sand-50 font-bold font-mono">
                      {exM}x
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {sens.entrySteps.map((enM, rIdx) => (
                  <tr key={enM}>
                    <td className="py-2 px-3 font-mono font-bold bg-sand-100 text-forest-950 border-r border-sand-200">
                      {enM}x
                    </td>
                    {sens.exitSteps.map((_, cIdx) => {
                      const irrVal = sens.irrMatrix[rIdx]?.[cIdx] ?? 0;
                      const isBaseCase = rIdx === 2 && cIdx === 2;

                      return (
                        <td
                          key={cIdx}
                          className={`py-2 px-3 font-mono font-semibold transition-colors ${
                            isBaseCase
                              ? 'bg-forest-900 text-sand-50 font-bold shadow-inner'
                              : irrVal >= 25
                              ? 'bg-emerald-100 text-emerald-950'
                              : irrVal >= 18
                              ? 'bg-emerald-50 text-emerald-900'
                              : irrVal >= 12
                              ? 'bg-sand-50 text-sand-900'
                              : 'bg-rose-50 text-rose-900'
                          }`}
                        >
                          {irrVal}%
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-4 pt-3 border-t border-sand-200 text-[11px] text-sand-600">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-forest-900 border" />
              <span>Base Case Intersection</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-100 border" />
              <span>&gt; 25% IRR</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-50 border" />
              <span>18% - 25% IRR</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
