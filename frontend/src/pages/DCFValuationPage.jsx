import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calculator,
  Sliders,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Layers,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  DollarSign,
  PieChart,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Scale
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
  PieChart as RechartsPie,
  Pie
} from 'recharts';
import { modelService } from '../services/modelService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';

export const DCFValuationPage = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [dcfData, setDcfData] = useState(null);
  const [scenario, setScenario] = useState('base');
  const [activeTab, setActiveTab] = useState('summary'); // 'summary', 'fcff', 'sensitivity_growth', 'sensitivity_multiple', 'charts'
  const [isDriversOpen, setIsDriversOpen] = useState(true);

  const [isLoading, setIsLoading] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form inputs for DCF parameters
  const [formInputs, setFormInputs] = useState({
    wacc: 9.25,
    terminalGrowthRate: 2.50,
    exitMultiple: 10.0,
    sharesOutstanding: 10000000,
    midYearConvention: true,
    primaryMethod: 'perpetuity',
    // CAPM sub-inputs
    riskFreeRate: 4.25,
    beta: 1.15,
    equityRiskPremium: 5.50,
    costOfDebt: 6.50,
    equityWeight: 75,
    debtWeight: 25
  });

  const loadDCF = async (targetScenario = scenario) => {
    try {
      setIsLoading(true);
      setError(null);

      const [projRes, dcfRes] = await Promise.all([
        projectService.getProjectById(projectId),
        modelService.getDCF(projectId, targetScenario)
      ]);

      if (projRes.success && projRes.data?.project) {
        setProject(projRes.data.project);
      }

      if (dcfRes.success && dcfRes.data?.dcf) {
        setDcfData(dcfRes.data.dcf);
        syncFormInputs(dcfRes.data.dcf);
      }
    } catch (err) {
      setError(err.message || 'Failed to initialize DCF valuation');
    } finally {
      setIsLoading(false);
    }
  };

  const syncFormInputs = (dcf) => {
    const asm = dcf.assumptions || {};
    const waccDet = dcf.waccDetails || {};
    setFormInputs({
      wacc: Number((asm.wacc * 100).toFixed(2)),
      terminalGrowthRate: Number((asm.terminalGrowthRate * 100).toFixed(2)),
      exitMultiple: Number(asm.exitMultiple || 10.0),
      sharesOutstanding: Number(asm.sharesOutstanding || 10000000),
      midYearConvention: asm.midYearConvention !== undefined ? asm.midYearConvention : true,
      primaryMethod: asm.primaryMethod || 'perpetuity',
      riskFreeRate: Number((waccDet.riskFreeRate * 100 || 4.25).toFixed(2)),
      beta: Number(waccDet.beta || 1.15),
      equityRiskPremium: Number((waccDet.equityRiskPremium * 100 || 5.50).toFixed(2)),
      costOfDebt: Number((waccDet.costOfDebt * 100 || 6.50).toFixed(2)),
      equityWeight: Number((waccDet.equityWeight * 100 || 75).toFixed(1)),
      debtWeight: Number((waccDet.debtWeight * 100 || 25).toFixed(1))
    });
  };

  useEffect(() => {
    loadDCF(scenario);
  }, [projectId, scenario]);

  const handleScenarioChange = (newScenario) => {
    setScenario(newScenario);
    setSuccessMsg(`Switched to ${newScenario.toUpperCase()} scenario`);
  };

  const handleRecalculate = async (e) => {
    e.preventDefault();
    try {
      setIsRecalculating(true);
      setError(null);

      const payload = {
        scenario,
        wacc: formInputs.wacc / 100,
        terminalGrowthRate: formInputs.terminalGrowthRate / 100,
        exitMultiple: Number(formInputs.exitMultiple),
        sharesOutstanding: Number(formInputs.sharesOutstanding),
        midYearConvention: formInputs.midYearConvention,
        primaryMethod: formInputs.primaryMethod,
        waccParameters: {
          riskFreeRate: formInputs.riskFreeRate / 100,
          beta: Number(formInputs.beta),
          equityRiskPremium: formInputs.equityRiskPremium / 100,
          costOfDebt: formInputs.costOfDebt / 100,
          equityWeight: formInputs.equityWeight / 100,
          debtWeight: formInputs.debtWeight / 100
        }
      };

      const res = await modelService.generateDCF(projectId, payload);
      if (res.success && res.data?.dcf) {
        setDcfData(res.data.dcf);
        setSuccessMsg(`DCF Valuation recalculated successfully: Implied Share Price $${res.data.dcf.valuationSummary.impliedSharePrice}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to recalculate DCF valuation');
    } finally {
      setIsRecalculating(false);
    }
  };

  const formatMoney = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '—';
    const num = Math.round(Number(val));
    if (num < 0) return `($${Math.abs(num).toLocaleString()})`;
    return `$${num.toLocaleString()}`;
  };

  const formatMoneyExact = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '—';
    return `$${Number(val).toFixed(2)}`;
  };

  const formatPercent = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '—';
    return `${(Number(val) * 100).toFixed(2)}%`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-sand-200 rounded animate-pulse" />
        <div className="h-96 bg-white border border-sand-300 rounded-lg animate-pulse" />
      </div>
    );
  }

  const valSummary = dcfData?.valuationSummary || {};
  const bridge = dcfData?.valuationBridge || {};
  const methodsComp = dcfData?.methodsComparison || {};
  const fcffList = dcfData?.fcffProjections || [];
  const sensGrowth = dcfData?.sensitivity?.waccVsGrowth || {};
  const sensMultiple = dcfData?.sensitivity?.waccVsMultiple || {};
  const waccDet = dcfData?.waccDetails || {};

  // Pie chart data for EV breakdown
  const evPieData = [
    { name: 'PV of 5Y Cash Flows', value: valSummary.cumulativePVOfCashFlows || 0, fill: '#AEA18E' },
    { name: 'PV of Terminal Value', value: valSummary.pvOfTerminalValue || 0, fill: '#1C352D' }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sand-300/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs text-sand-600 font-mono">
            <Link to={`/projects/${projectId}`} className="hover:text-forest-900 hover:underline">
              {project?.projectName || 'Project Workspace'}
            </Link>
            <span>/</span>
            <span>DCF Valuation</span>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
              Discounted Cash Flow (DCF) Valuation
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono uppercase tracking-wider font-semibold bg-sand-200 text-sand-800 border border-sand-300">
              {scenario} Case
            </span>
          </div>
          <p className="text-xs text-sand-600 mt-1">
            Unlevered Free Cash Flow (FCFF) projections discounted at CAPM-derived WACC with Perpetuity Growth and Exit Multiple Terminal Values.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Scenario Selector */}
          <div className="bg-sand-100 p-1 rounded-lg border border-sand-300 flex items-center gap-1 text-xs font-semibold">
            {['base', 'bull', 'bear'].map((sc) => (
              <button
                key={sc}
                onClick={() => handleScenarioChange(sc)}
                className={`px-3 py-1.5 rounded-md capitalize transition-all ${
                  scenario === sc
                    ? 'bg-forest-900 text-sand-50 shadow-xs'
                    : 'text-sand-700 hover:text-forest-900 hover:bg-sand-200'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/projects/${projectId}/three-statement`)}
          >
            <span>3-Statement Model</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/projects/${projectId}/export`)}
            className="bg-forest-900 text-sand-50 hover:bg-forest-800"
          >
            <span>Export Excel Workbook &rarr;</span>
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

      {successMsg && (
        <div className="p-4 rounded-lg bg-forest-50 border border-forest-300 text-forest-950 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-700" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-forest-800 font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* INSTITUTIONAL VALUATION KPI SUMMARY BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Implied Share Price */}
        <div className="bg-forest-950 text-sand-50 rounded-xl p-5 border border-forest-900 shadow-sm">
          <div className="flex items-center justify-between text-xs text-sand-400 font-semibold uppercase tracking-wider">
            <span>Implied Share Price</span>
            <DollarSign className="h-4 w-4 text-forest-400" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono tracking-tight text-sand-50">
            {formatMoneyExact(valSummary.impliedSharePrice)}
          </div>
          <div className="mt-1 text-[11px] text-sand-400">
            Based on {valSummary.primaryMethod === 'perpetuity' ? 'Gordon Growth Perpetuity' : 'Exit EBITDA Multiple'}
          </div>
        </div>

        {/* Enterprise Value */}
        <div className="bg-white rounded-xl p-5 border border-sand-300 shadow-xs">
          <div className="flex items-center justify-between text-xs text-sand-600 font-semibold uppercase tracking-wider">
            <span>Enterprise Value (EV)</span>
            <Scale className="h-4 w-4 text-forest-700" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-forest-950">
            {formatMoney(valSummary.enterpriseValue)}
          </div>
          <div className="mt-1 text-[11px] text-sand-500 font-mono">
            PV of FCFF: {((valSummary.pvCashFlowsPercentOfEV || 0) * 100).toFixed(1)}% • PV of TV: {((valSummary.pvTerminalValuePercentOfEV || 0) * 100).toFixed(1)}%
          </div>
        </div>

        {/* Equity Value */}
        <div className="bg-white rounded-xl p-5 border border-sand-300 shadow-xs">
          <div className="flex items-center justify-between text-xs text-sand-600 font-semibold uppercase tracking-wider">
            <span>Implied Equity Value</span>
            <Building2 className="h-4 w-4 text-forest-700" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-forest-950">
            {formatMoney(valSummary.equityValue)}
          </div>
          <div className="mt-1 text-[11px] text-sand-500 font-mono">
            Net Debt Deduction: {formatMoney(bridge.netDebt)}
          </div>
        </div>

        {/* Discount Rate (WACC) */}
        <div className="bg-white rounded-xl p-5 border border-sand-300 shadow-xs">
          <div className="flex items-center justify-between text-xs text-sand-600 font-semibold uppercase tracking-wider">
            <span>Discount Rate (WACC)</span>
            <TrendingUp className="h-4 w-4 text-forest-700" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-forest-950">
            {formatPercent(waccDet.wacc)}
          </div>
          <div className="mt-1 text-[11px] text-sand-500 font-mono">
            Ke: {formatPercent(waccDet.costOfEquity)} • Kd(after-tax): {formatPercent(waccDet.afterTaxCostOfDebt)}
          </div>
        </div>
      </div>

      {/* DYNAMIC DCF ASSUMPTIONS & WACC CALCULATOR DRAWER */}
      <div className="bg-white rounded-xl border border-sand-300 shadow-xs overflow-hidden">
        <button
          onClick={() => setIsDriversOpen(!isDriversOpen)}
          className="w-full px-6 py-3.5 bg-sand-100/70 hover:bg-sand-100 border-b border-sand-300 flex items-center justify-between text-left transition-colors"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-forest-950 uppercase tracking-wider font-mono">
            <Sliders className="h-4 w-4 text-forest-700" />
            <span>Valuation Parameters & WACC Calculator ({scenario.toUpperCase()} CASE)</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-sand-600">
            <span>{isDriversOpen ? 'Collapse Parameters' : 'Expand Parameters'}</span>
            {isDriversOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </button>

        {isDriversOpen && (
          <form onSubmit={handleRecalculate} className="p-6 space-y-6">
            {/* Primary Valuation Method & Timing */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-sand-200">
              <div>
                <label className="block text-xs font-bold text-sand-800 uppercase tracking-wider mb-1">
                  Primary Valuation Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormInputs({ ...formInputs, primaryMethod: 'perpetuity' })}
                    className={`px-3 py-2 rounded-md text-xs font-semibold text-center border transition-all ${
                      formInputs.primaryMethod === 'perpetuity'
                        ? 'border-forest-700 bg-forest-900 text-sand-50 shadow-xs'
                        : 'border-sand-300 bg-sand-50 text-sand-700 hover:bg-sand-100'
                    }`}
                  >
                    Perpetuity Growth
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormInputs({ ...formInputs, primaryMethod: 'exit_multiple' })}
                    className={`px-3 py-2 rounded-md text-xs font-semibold text-center border transition-all ${
                      formInputs.primaryMethod === 'exit_multiple'
                        ? 'border-forest-700 bg-forest-900 text-sand-50 shadow-xs'
                        : 'border-sand-300 bg-sand-50 text-sand-700 hover:bg-sand-100'
                    }`}
                  >
                    Exit Multiple
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-sand-800 uppercase tracking-wider mb-1">
                  Cash Flow Discounting Convention
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormInputs({ ...formInputs, midYearConvention: true })}
                    className={`px-3 py-2 rounded-md text-xs font-semibold text-center border transition-all ${
                      formInputs.midYearConvention
                        ? 'border-forest-700 bg-forest-900 text-sand-50 shadow-xs'
                        : 'border-sand-300 bg-sand-50 text-sand-700 hover:bg-sand-100'
                    }`}
                  >
                    Mid-Year (IB Standard)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormInputs({ ...formInputs, midYearConvention: false })}
                    className={`px-3 py-2 rounded-md text-xs font-semibold text-center border transition-all ${
                      !formInputs.midYearConvention
                        ? 'border-forest-700 bg-forest-900 text-sand-50 shadow-xs'
                        : 'border-sand-300 bg-sand-50 text-sand-700 hover:bg-sand-100'
                    }`}
                  >
                    End-of-Year
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-sand-800 uppercase tracking-wider mb-1">
                  Diluted Shares Outstanding
                </label>
                <input
                  type="number"
                  value={formInputs.sharesOutstanding}
                  onChange={(e) => setFormInputs({ ...formInputs, sharesOutstanding: Number(e.target.value) })}
                  className="fin-input text-xs font-mono font-bold text-forest-950"
                  placeholder="10000000"
                />
              </div>
            </div>

            {/* WACC Components & Terminal Drivers */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider mb-1">
                  Risk-Free Rate (Rf) %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.05"
                    value={formInputs.riskFreeRate}
                    onChange={(e) => setFormInputs({ ...formInputs, riskFreeRate: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider mb-1">
                  Levered Beta (β)
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={formInputs.beta}
                  onChange={(e) => setFormInputs({ ...formInputs, beta: Number(e.target.value) })}
                  className="fin-input text-xs font-mono font-bold text-forest-950"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider mb-1">
                  Equity Risk Premium %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.equityRiskPremium}
                    onChange={(e) => setFormInputs({ ...formInputs, equityRiskPremium: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider mb-1">
                  Pre-Tax Cost of Debt %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.costOfDebt}
                    onChange={(e) => setFormInputs({ ...formInputs, costOfDebt: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider mb-1">
                  Terminal Growth (g) %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.terminalGrowthRate}
                    onChange={(e) => setFormInputs({ ...formInputs, terminalGrowthRate: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider mb-1">
                  Exit Multiple (EV/EBITDA)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    value={formInputs.exitMultiple}
                    onChange={(e) => setFormInputs({ ...formInputs, exitMultiple: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">x</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-sand-200 flex items-center justify-between">
              <span className="text-xs text-sand-500 font-mono">
                Computed CAPM Cost of Equity: {formatPercent(waccDet.costOfEquity)} • Blended WACC: {formatPercent(waccDet.wacc)}
              </span>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isRecalculating}
                className="bg-forest-900 text-sand-50 hover:bg-forest-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Recalculate DCF Valuation</span>
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* WORKSPACE NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-sand-300">
        <button
          onClick={() => setActiveTab('summary')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'summary'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Valuation Summary & Bridge
        </button>
        <button
          onClick={() => setActiveTab('fcff')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'fcff'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Unlevered Free Cash Flow (FCFF) Schedule
        </button>
        <button
          onClick={() => setActiveTab('sensitivity_growth')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'sensitivity_growth'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          2D Sensitivity: WACC vs. Growth Rate
        </button>
        <button
          onClick={() => setActiveTab('sensitivity_multiple')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'sensitivity_multiple'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          2D Sensitivity: WACC vs. Exit Multiple
        </button>
        <button
          onClick={() => setActiveTab('charts')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'charts'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Valuation Visuals
        </button>
      </div>

      {/* SPREADSHEET CONTENT DISPLAY */}
      <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
        {/* 1. VALUATION SUMMARY & NET DEBT BRIDGE */}
        {activeTab === 'summary' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bridge Waterfall Table */}
              <div className="border border-sand-300 rounded-lg p-5 bg-sand-50/50">
                <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider mb-4 pb-2 border-b border-sand-200">
                  Enterprise Value to Equity Value Bridge
                </h3>
                <table className="w-full text-xs font-mono">
                  <tbody className="divide-y divide-sand-200/80">
                    <tr className="font-bold text-sand-900">
                      <td className="py-2.5 font-sans">Cumulative PV of 5-Year Cash Flows</td>
                      <td className="py-2.5 text-right font-bold">{formatMoney(valSummary.cumulativePVOfCashFlows)}</td>
                    </tr>
                    <tr className="font-bold text-sand-900">
                      <td className="py-2.5 font-sans">(+) Present Value of Terminal Value</td>
                      <td className="py-2.5 text-right font-bold">{formatMoney(valSummary.pvOfTerminalValue)}</td>
                    </tr>
                    <tr className="font-bold bg-sand-100 text-forest-950 border-t-2 border-forest-900">
                      <td className="py-3 font-sans">Implied Enterprise Value (EV)</td>
                      <td className="py-3 text-right font-bold text-sm">{formatMoney(bridge.enterpriseValue)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-4 font-sans text-sand-700">(-) Total Debt</td>
                      <td className="py-2.5 text-right text-red-700">{formatMoney(-Math.abs(bridge.lessTotalDebt))}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-4 font-sans text-sand-700">(+) Cash & Cash Equivalents</td>
                      <td className="py-2.5 text-right text-forest-800">{formatMoney(bridge.plusCash)}</td>
                    </tr>
                    <tr className="bg-sand-50 font-medium">
                      <td className="py-2 font-sans italic pl-4">(=) Net Debt Adjustment</td>
                      <td className="py-2 text-right">{formatMoney(bridge.netDebt)}</td>
                    </tr>
                    <tr className="font-bold bg-forest-50 text-forest-950 border-t-2 border-forest-800">
                      <td className="py-3 font-sans">Implied Equity Value</td>
                      <td className="py-3 text-right font-bold text-sm">{formatMoney(bridge.equityValue)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 font-sans text-sand-700">(÷) Diluted Shares Outstanding</td>
                      <td className="py-2.5 text-right">{bridge.sharesOutstanding?.toLocaleString()} shares</td>
                    </tr>
                    <tr className="font-bold bg-forest-900 text-sand-50 text-sm">
                      <td className="py-3.5 px-3 font-sans">Implied Value Per Share</td>
                      <td className="py-3.5 px-3 text-right font-bold">{formatMoneyExact(bridge.impliedSharePrice)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Side-by-Side Methods Comparison Card */}
              <div className="border border-sand-300 rounded-lg p-5 bg-sand-50/50 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider mb-4 pb-2 border-b border-sand-200">
                    Perpetuity Growth vs. Exit Multiple Method Comparison
                  </h3>

                  <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                    {/* Method 1 */}
                    <div className="p-4 bg-white rounded-lg border border-sand-300">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sand-500 font-sans block mb-2">
                        Perpetuity Growth Method
                      </span>
                      <div className="space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-sand-600">Terminal Growth:</span>
                          <span className="font-bold">{formatPercent(methodsComp.perpetuityGrowth?.terminalGrowthRate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sand-600">Terminal Value:</span>
                          <span className="font-bold">{formatMoney(methodsComp.perpetuityGrowth?.terminalValue)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sand-600">PV of TV:</span>
                          <span className="font-bold">{formatMoney(methodsComp.perpetuityGrowth?.pvOfTerminalValue)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-sand-200 font-bold text-forest-950">
                          <span>Enterprise Value:</span>
                          <span>{formatMoney(methodsComp.perpetuityGrowth?.enterpriseValue)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-forest-900 text-sm pt-1">
                          <span>Share Price:</span>
                          <span>{formatMoneyExact(methodsComp.perpetuityGrowth?.impliedSharePrice)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Method 2 */}
                    <div className="p-4 bg-white rounded-lg border border-sand-300">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sand-500 font-sans block mb-2">
                        Exit Multiple Method
                      </span>
                      <div className="space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-sand-600">Exit Multiple:</span>
                          <span className="font-bold">{methodsComp.exitMultiple?.exitMultiple}x EBITDA</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sand-600">Terminal Value:</span>
                          <span className="font-bold">{formatMoney(methodsComp.exitMultiple?.terminalValue)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sand-600">PV of TV:</span>
                          <span className="font-bold">{formatMoney(methodsComp.exitMultiple?.pvOfTerminalValue)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-sand-200 font-bold text-forest-950">
                          <span>Enterprise Value:</span>
                          <span>{formatMoney(methodsComp.exitMultiple?.enterpriseValue)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-forest-900 text-sm pt-1">
                          <span>Share Price:</span>
                          <span>{formatMoneyExact(methodsComp.exitMultiple?.impliedSharePrice)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] text-sand-500 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-forest-700 shrink-0" />
                  <span>Deterministic Decimal.js arithmetic prevents floating point discrepancies</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. UNLEVERED FREE CASH FLOW (FCFF) TABLE */}
        {activeTab === 'fcff' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-sand-200 bg-sand-100 text-sand-800 font-bold">
                  <th className="p-3 font-sans w-72">Line Item ($ in USD)</th>
                  {fcffList.map((item) => (
                    <th key={item.period} className="p-3 text-right">
                      FY{item.period} (Yr {item.yearIndex})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/80 text-sand-900">
                <tr className="font-semibold bg-sand-50/50">
                  <td className="p-2.5 font-sans">Operating Income (EBIT)</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-2.5 text-right">{formatMoney(item.ebit)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">Effective Tax Rate</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-2.5 text-right font-medium text-sand-600">{formatPercent(item.taxRate)}</td>
                  ))}
                </tr>
                <tr className="font-bold bg-sand-100/50">
                  <td className="p-2.5 font-sans text-forest-950">(=) NOPAT (EBIT × [1 - Tax])</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-2.5 text-right font-bold">{formatMoney(item.nopat)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">(+) Depreciation & Amortization</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-2.5 text-right">{formatMoney(item.depreciationAmortization)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">(-) Capital Expenditure (CapEx)</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-2.5 text-right text-red-700">{formatMoney(-Math.abs(item.capex))}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 pl-6 font-sans">(-) Change in Working Capital (ΔNWC)</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-2.5 text-right">{formatMoney(-item.changeInWorkingCapital)}</td>
                  ))}
                </tr>
                <tr className="font-bold bg-forest-50 text-forest-950 border-t-2 border-forest-800">
                  <td className="p-3 font-sans">(=) Free Cash Flow to Firm (FCFF)</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-3 text-right font-bold text-sm text-forest-900">{formatMoney(item.fcff)}</td>
                  ))}
                </tr>
                <tr className="text-sand-600 text-[11px]">
                  <td className="p-2.5 font-sans italic">Discount Factor ({valSummary.midYearConvention ? 'Mid-Year' : 'End-Year'})</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-2.5 text-right font-mono font-medium">{item.discountFactor.toFixed(4)}</td>
                  ))}
                </tr>
                <tr className="font-bold bg-sand-100 text-forest-950 border-t border-sand-300">
                  <td className="p-3 font-sans">Present Value of FCFF</td>
                  {fcffList.map((item) => (
                    <td key={item.period} className="p-3 text-right font-bold">{formatMoney(item.pvFCFF)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 3. 2D SENSITIVITY: WACC VS TERMINAL GROWTH RATE */}
        {activeTab === 'sensitivity_growth' && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-forest-950 font-sans">
                Enterprise Value Sensitivity ($ in Millions): WACC vs. Terminal Growth Rate
              </h3>
              <p className="text-xs text-sand-500 mt-0.5">
                Evaluates valuation variations across ±1.0% WACC and ±0.50% perpetuity growth shifts.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs font-mono border border-sand-300">
                <thead>
                  <tr className="bg-sand-100 border-b border-sand-300 text-sand-800">
                    <th className="p-3 font-sans font-bold bg-sand-200 border-r border-sand-300">WACC \ Growth (g)</th>
                    {sensGrowth.growthValues?.map((g) => (
                      <th key={g} className="p-3 font-bold border-r border-sand-300 last:border-none">
                        {(g * 100).toFixed(2)}%
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200">
                  {sensGrowth.waccValues?.map((w, rowIdx) => (
                    <tr key={w} className="hover:bg-sand-50">
                      <td className="p-2.5 font-bold bg-sand-100 border-r border-sand-300 font-mono text-forest-950">
                        {(w * 100).toFixed(2)}%
                      </td>
                      {sensGrowth.enterpriseValueMatrix?.[rowIdx]?.map((val, colIdx) => {
                        const isBase = rowIdx === 2 && colIdx === 2;
                        return (
                          <td
                            key={colIdx}
                            className={`p-2.5 border-r border-sand-200 last:border-none ${
                              isBase
                                ? 'bg-forest-900 text-sand-50 font-bold shadow-inner'
                                : 'text-sand-900'
                            }`}
                          >
                            {val ? `$${(val / 1000000).toFixed(2)}M` : 'N/A'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Share Price Sensitivity Table */}
            <div className="pt-4 border-t border-sand-200">
              <h3 className="text-sm font-bold text-forest-950 font-sans mb-2">
                Implied Share Price Sensitivity ($ per share)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs font-mono border border-sand-300">
                  <thead>
                    <tr className="bg-sand-100 border-b border-sand-300 text-sand-800">
                      <th className="p-2.5 font-sans font-bold bg-sand-200 border-r border-sand-300">WACC \ Growth</th>
                      {sensGrowth.growthValues?.map((g) => (
                        <th key={g} className="p-2.5 font-bold border-r border-sand-300 last:border-none">
                          {(g * 100).toFixed(2)}%
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    {sensGrowth.waccValues?.map((w, rowIdx) => (
                      <tr key={w} className="hover:bg-sand-50">
                        <td className="p-2 font-bold bg-sand-100 border-r border-sand-300 font-mono text-forest-950">
                          {(w * 100).toFixed(2)}%
                        </td>
                        {sensGrowth.sharePriceMatrix?.[rowIdx]?.map((val, colIdx) => {
                          const isBase = rowIdx === 2 && colIdx === 2;
                          return (
                            <td
                              key={colIdx}
                              className={`p-2 border-r border-sand-200 last:border-none ${
                                isBase
                                  ? 'bg-forest-900 text-sand-50 font-bold'
                                  : 'text-sand-900'
                              }`}
                            >
                              {val ? `$${val.toFixed(2)}` : 'N/A'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. 2D SENSITIVITY: WACC VS EXIT MULTIPLE */}
        {activeTab === 'sensitivity_multiple' && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-forest-950 font-sans">
                Enterprise Value Sensitivity ($ in Millions): WACC vs. Exit Multiple
              </h3>
              <p className="text-xs text-sand-500 mt-0.5">
                Evaluates valuation variations across ±1.0% WACC and ±2.0x exit EBITDA multiple shifts.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs font-mono border border-sand-300">
                <thead>
                  <tr className="bg-sand-100 border-b border-sand-300 text-sand-800">
                    <th className="p-3 font-sans font-bold bg-sand-200 border-r border-sand-300">WACC \ Multiple</th>
                    {sensMultiple.multipleValues?.map((m) => (
                      <th key={m} className="p-3 font-bold border-r border-sand-300 last:border-none">
                        {m.toFixed(1)}x
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200">
                  {sensMultiple.waccValues?.map((w, rowIdx) => (
                    <tr key={w} className="hover:bg-sand-50">
                      <td className="p-2.5 font-bold bg-sand-100 border-r border-sand-300 font-mono text-forest-950">
                        {(w * 100).toFixed(2)}%
                      </td>
                      {sensMultiple.enterpriseValueMatrix?.[rowIdx]?.map((val, colIdx) => {
                        const isBase = rowIdx === 2 && colIdx === 2;
                        return (
                          <td
                            key={colIdx}
                            className={`p-2.5 border-r border-sand-200 last:border-none ${
                              isBase
                                ? 'bg-forest-900 text-sand-50 font-bold shadow-inner'
                                : 'text-sand-900'
                            }`}
                          >
                            {val ? `$${(val / 1000000).toFixed(2)}M` : 'N/A'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Share Price Sensitivity Table */}
            <div className="pt-4 border-t border-sand-200">
              <h3 className="text-sm font-bold text-forest-950 font-sans mb-2">
                Implied Share Price Sensitivity ($ per share)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs font-mono border border-sand-300">
                  <thead>
                    <tr className="bg-sand-100 border-b border-sand-300 text-sand-800">
                      <th className="p-2.5 font-sans font-bold bg-sand-200 border-r border-sand-300">WACC \ Multiple</th>
                      {sensMultiple.multipleValues?.map((m) => (
                        <th key={m} className="p-2.5 font-bold border-r border-sand-300 last:border-none">
                          {m.toFixed(1)}x
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    {sensMultiple.waccValues?.map((w, rowIdx) => (
                      <tr key={w} className="hover:bg-sand-50">
                        <td className="p-2 font-bold bg-sand-100 border-r border-sand-300 font-mono text-forest-950">
                          {(w * 100).toFixed(2)}%
                        </td>
                        {sensMultiple.sharePriceMatrix?.[rowIdx]?.map((val, colIdx) => {
                          const isBase = rowIdx === 2 && colIdx === 2;
                          return (
                            <td
                              key={colIdx}
                              className={`p-2 border-r border-sand-200 last:border-none ${
                                isBase
                                  ? 'bg-forest-900 text-sand-50 font-bold'
                                  : 'text-sand-900'
                              }`}
                            >
                              {val ? `$${val.toFixed(2)}` : 'N/A'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. VALUATION CHARTS */}
        {activeTab === 'charts' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Enterprise Value Composition Donut */}
              <div className="border border-sand-300 rounded-lg p-5 bg-sand-50/50">
                <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider mb-2 font-sans">
                  Enterprise Value Composition (PV Breakdown)
                </h3>
                <p className="text-xs text-sand-500 mb-4">
                  Visualizing cash flows contribution during the explicit forecast period vs. terminal value.
                </p>
                <div className="h-64 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={evPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                      >
                        {evPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatMoney(value)} />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* FCFF Trajectory Chart */}
              <div className="border border-sand-300 rounded-lg p-5 bg-sand-50/50">
                <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider mb-2 font-sans">
                  Unlevered Free Cash Flow Profile ($M)
                </h3>
                <p className="text-xs text-sand-500 mb-4">
                  Annual FCFF generation across the 5-year explicit forecast horizon.
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={fcffList.map(item => ({
                        period: `FY${item.period}`,
                        fcff: Number((item.fcff / 1000000).toFixed(2)),
                        pvFCFF: Number((item.pvFCFF / 1000000).toFixed(2))
                      }))}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <XAxis dataKey="period" tick={{ fill: '#4F473B', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#4F473B', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#13251F',
                          border: '1px solid #26493E',
                          borderRadius: '6px',
                          color: '#FBF9F6',
                          fontSize: '12px'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                      <Bar dataKey="fcff" name="Nominal FCFF ($M)" fill="#AEA18E" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="pvFCFF" name="Discounted PV of FCFF ($M)" fill="#26493E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="p-6 bg-white rounded-xl border border-sand-300 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-forest-950 font-sans">
            Ready for Institutional Excel Export?
          </h3>
          <p className="text-xs text-sand-600 mt-0.5">
            Phase 6 generates multi-worksheet `.xlsx` workbooks featuring native Excel formulas, investment banking styling, and immutable audit logs.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate(`/projects/${projectId}/export`)}
          className="bg-forest-900 text-sand-50 hover:bg-forest-800"
        >
          <span>Proceed to Excel & Audit Trail (Phase 6) &rarr;</span>
        </Button>
      </div>
    </div>
  );
};
