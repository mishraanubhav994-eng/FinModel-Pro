import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calculator,
  Sliders,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Layers,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
  FileSpreadsheet,
  BarChart3,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { modelService } from '../services/modelService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const ThreeStatementPage = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [model, setModel] = useState(null);
  const [assumptions, setAssumptions] = useState(null);
  const [scenario, setScenario] = useState('base');
  const [activeTab, setActiveTab] = useState('integrated'); // 'integrated', 'income_statement', 'balance_sheet', 'cash_flow', 'charts'
  const [isAssumptionsOpen, setIsAssumptionsOpen] = useState(true);

  const [isLoading, setIsLoading] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Editable assumption form state
  const [formInputs, setFormInputs] = useState({
    revenueGrowthRate: 12,
    cogsPercent: 58,
    opexPercent: 18,
    depreciationPercentOfPPE: 10,
    taxRate: 21,
    capexPercentOfRevenue: 8,
    arPercentOfRevenue: 12,
    inventoryPercentOfCOGS: 16,
    apPercentOfCOGS: 17,
    interestRate: 6,
    dividendPayoutRatio: 0,
    annualDebtRepayment: 0
  });

  const loadModelData = async (targetScenario = scenario) => {
    try {
      setIsLoading(true);
      setError(null);

      const [projRes, modelRes] = await Promise.all([
        projectService.getProjectById(projectId),
        modelService.generateThreeStatement(projectId, { scenario: targetScenario })
      ]);

      if (projRes.success && projRes.data?.project) {
        setProject(projRes.data.project);
      }

      if (modelRes.success && modelRes.data?.model) {
        setModel(modelRes.data.model);
        if (modelRes.data.assumptions) {
          setAssumptions(modelRes.data.assumptions);
          syncFormInputs(modelRes.data.assumptions);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to initialize Three-Statement model');
    } finally {
      setIsLoading(false);
    }
  };

  const syncFormInputs = (asm) => {
    setFormInputs({
      revenueGrowthRate: Number((asm.revenueGrowthRate * 100).toFixed(1)),
      cogsPercent: Number((asm.cogsPercent * 100).toFixed(1)),
      opexPercent: Number((asm.opexPercent * 100).toFixed(1)),
      depreciationPercentOfPPE: Number((asm.depreciationPercentOfPPE * 100).toFixed(1)),
      taxRate: Number((asm.taxRate * 100).toFixed(1)),
      capexPercentOfRevenue: Number((asm.capexPercentOfRevenue * 100).toFixed(1)),
      arPercentOfRevenue: Number((asm.arPercentOfRevenue * 100).toFixed(1)),
      inventoryPercentOfCOGS: Number((asm.inventoryPercentOfCOGS * 100).toFixed(1)),
      apPercentOfCOGS: Number((asm.apPercentOfCOGS * 100).toFixed(1)),
      interestRate: Number((asm.interestRate * 100).toFixed(1)),
      dividendPayoutRatio: Number(((asm.dividendPayoutRatio || 0) * 100).toFixed(1)),
      annualDebtRepayment: Number(asm.annualDebtRepayment || 0)
    });
  };

  useEffect(() => {
    loadModelData(scenario);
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

      // Convert percentages back to decimals
      const payload = {
        scenario,
        revenueGrowthRate: formInputs.revenueGrowthRate / 100,
        cogsPercent: formInputs.cogsPercent / 100,
        opexPercent: formInputs.opexPercent / 100,
        depreciationPercentOfPPE: formInputs.depreciationPercentOfPPE / 100,
        taxRate: formInputs.taxRate / 100,
        capexPercentOfRevenue: formInputs.capexPercentOfRevenue / 100,
        arPercentOfRevenue: formInputs.arPercentOfRevenue / 100,
        inventoryPercentOfCOGS: formInputs.inventoryPercentOfCOGS / 100,
        apPercentOfCOGS: formInputs.apPercentOfCOGS / 100,
        interestRate: formInputs.interestRate / 100,
        dividendPayoutRatio: formInputs.dividendPayoutRatio / 100,
        annualDebtRepayment: Number(formInputs.annualDebtRepayment)
      };

      const res = await modelService.updateAssumptions(projectId, payload);
      if (res.success && res.data) {
        setModel(res.data.model);
        setAssumptions(res.data.assumptions);
        setSuccessMsg(`Model recalculated successfully: Snapshot v${res.data.model.version} saved`);
      }
    } catch (err) {
      setError(err.message || 'Failed to recalculate financial model');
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

  const formatPercent = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '—';
    return `${(val * 100).toFixed(1)}%`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-sand-200 rounded animate-pulse" />
        <div className="h-96 bg-white border border-sand-300 rounded-lg animate-pulse" />
      </div>
    );
  }

  const modelResults = model?.results?.threeStatement || {};
  const allPeriods = modelResults.allPeriods || [];
  const historicalPeriods = modelResults.historicalPeriods || [];
  const forecastPeriods = modelResults.forecastPeriods || [];
  const isStatements = modelResults.incomeStatement || {};
  const bsStatements = modelResults.balanceSheet || {};
  const cfStatements = modelResults.cashFlow || {};
  const metrics = modelResults.metrics || {};
  const reconciliation = modelResults.reconciliation || [];
  const isAllBalanced = reconciliation.every(r => r.isBalanced);

  // Prepare Chart Data
  const chartData = allPeriods.map((p) => ({
    period: `FY${p}`,
    revenue: isStatements[p]?.revenue ? Math.round(isStatements[p].revenue / 1000000) : 0,
    ebitda: isStatements[p]?.ebitda ? Math.round(isStatements[p].ebitda / 1000000) : 0,
    netIncome: isStatements[p]?.netIncome ? Math.round(isStatements[p].netIncome / 1000000) : 0,
    ebitdaMargin: metrics[p]?.ebitdaMargin ? Number((metrics[p].ebitdaMargin * 100).toFixed(1)) : 0
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sand-300/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs text-sand-600 font-mono">
            <Link to={`/projects/${projectId}`} className="hover:text-forest-900 hover:underline">
              {project?.projectName || 'Project Workspace'}
            </Link>
            <span>/</span>
            <span>Three-Statement Financial Model</span>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
              Three-Statement Projection Engine
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-forest-100 text-forest-900 border border-forest-300">
              Snapshot v{model?.version || 1}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono uppercase tracking-wider font-semibold bg-sand-200 text-sand-800 border border-sand-300">
              {scenario} Case
            </span>
          </div>
          <p className="text-xs text-sand-600 mt-1">
            Dynamic forecasting engine linking P&L, Balance Sheet, and Cash Flow with zero arbitrary plugs.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Scenario Tabs */}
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
            variant="primary"
            size="sm"
            onClick={() => navigate(`/projects/${projectId}/dcf`)}
            className="bg-forest-900 text-sand-50 hover:bg-forest-800"
          >
            <span>Run DCF Valuation &rarr;</span>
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

      {/* Balance Sheet Integrity Guarantee Bar */}
      <div className={`p-4 rounded-lg flex items-center justify-between text-xs border ${
        isAllBalanced
          ? 'bg-forest-900 text-sand-50 border-forest-800'
          : 'bg-amber-100 text-amber-950 border-amber-300'
      }`}>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className={`h-5 w-5 ${isAllBalanced ? 'text-forest-300' : 'text-amber-800'}`} />
          <div>
            <span className="font-bold font-mono">
              Balance Sheet Reconciliation Status: {isAllBalanced ? 'ASSETS ≡ LIABILITIES + EQUITY [PERFECTLY BALANCED ✓]' : 'RECONCILIATION VARIANCE DETECTED'}
            </span>
            <p className="text-[11px] opacity-80 mt-0.5">
              Net Income flows into Retained Earnings; CapEx updates PP&E; and ending cash from CFS closes the balance sheet across all {forecastPeriods.length} forecast years.
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded bg-forest-800 border border-forest-700 text-sand-100 font-mono text-[11px] uppercase tracking-wider">
          Arbitrary-Scale Decimal.js
        </span>
      </div>

      {/* DYNAMIC ASSUMPTIONS DRAWER */}
      <div className="bg-white rounded-xl border border-sand-300 shadow-xs overflow-hidden">
        <button
          onClick={() => setIsAssumptionsOpen(!isAssumptionsOpen)}
          className="w-full px-6 py-3.5 bg-sand-100/70 hover:bg-sand-100 border-b border-sand-300 flex items-center justify-between text-left transition-colors"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-forest-950 uppercase tracking-wider font-mono">
            <Sliders className="h-4 w-4 text-forest-700" />
            <span>Dynamic Operational & Financial Assumptions ({scenario.toUpperCase()} CASE)</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-sand-600">
            <span>{isAssumptionsOpen ? 'Collapse Controls' : 'Expand Controls'}</span>
            {isAssumptionsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </button>

        {isAssumptionsOpen && (
          <form onSubmit={handleRecalculate} className="p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {/* Revenue Growth */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  Revenue Growth %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.revenueGrowthRate}
                    onChange={(e) => setFormInputs({ ...formInputs, revenueGrowthRate: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* COGS % */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  COGS % of Rev
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.cogsPercent}
                    onChange={(e) => setFormInputs({ ...formInputs, cogsPercent: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* OpEx % */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  OpEx % of Rev
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.opexPercent}
                    onChange={(e) => setFormInputs({ ...formInputs, opexPercent: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* D&A % of PPE */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  D&A % of PP&E
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.depreciationPercentOfPPE}
                    onChange={(e) => setFormInputs({ ...formInputs, depreciationPercentOfPPE: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* Tax Rate % */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  Corp Tax Rate %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.taxRate}
                    onChange={(e) => setFormInputs({ ...formInputs, taxRate: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* CapEx % of Rev */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  CapEx % of Rev
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.capexPercentOfRevenue}
                    onChange={(e) => setFormInputs({ ...formInputs, capexPercentOfRevenue: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* AR % of Rev */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  AR % of Rev (DSO)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.arPercentOfRevenue}
                    onChange={(e) => setFormInputs({ ...formInputs, arPercentOfRevenue: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* Inventory % of COGS */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  Inventory % (DIO)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.inventoryPercentOfCOGS}
                    onChange={(e) => setFormInputs({ ...formInputs, inventoryPercentOfCOGS: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* AP % of COGS */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  AP % (DPO)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.apPercentOfCOGS}
                    onChange={(e) => setFormInputs({ ...formInputs, apPercentOfCOGS: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* Interest Rate */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  Debt Interest %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formInputs.interestRate}
                    onChange={(e) => setFormInputs({ ...formInputs, interestRate: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>

              {/* Debt Repayment */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  Annual Debt Repay ($)
                </label>
                <input
                  type="number"
                  value={formInputs.annualDebtRepayment}
                  onChange={(e) => setFormInputs({ ...formInputs, annualDebtRepayment: Number(e.target.value) })}
                  className="fin-input text-xs font-mono font-bold text-forest-950"
                  placeholder="0"
                />
              </div>

              {/* Dividend Payout % */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-sand-700 uppercase tracking-wider">
                  Dividend Payout %
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    value={formInputs.dividendPayoutRatio}
                    onChange={(e) => setFormInputs({ ...formInputs, dividendPayoutRatio: Number(e.target.value) })}
                    className="fin-input pr-7 text-xs font-mono font-bold text-forest-950"
                  />
                  <span className="absolute right-2.5 top-2 text-xs text-sand-400 font-mono">%</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-sand-200 flex items-center justify-between">
              <span className="text-[11px] text-sand-500 font-mono">
                Clicking recalculate recalculates linked statements and generates an audit log entry.
              </span>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isRecalculating}
                className="bg-forest-900 text-sand-50 hover:bg-forest-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Recalculate Dynamic Model</span>
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* MODEL STATEMENTS WORKSPACE TABS */}
      <div className="flex items-center gap-2 border-b border-sand-300">
        <button
          onClick={() => setActiveTab('integrated')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'integrated'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Integrated 3-Statement Model
        </button>
        <button
          onClick={() => setActiveTab('income_statement')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'income_statement'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Income Statement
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
        <button
          onClick={() => setActiveTab('charts')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
            activeTab === 'charts'
              ? 'border-forest-900 text-forest-950 bg-white'
              : 'border-transparent text-sand-600 hover:text-forest-900'
          }`}
        >
          Visual Analytics & Trajectory
        </button>
      </div>

      {/* SPREADSHEET TABLE WORKSPACE */}
      <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
        {/* 1. INTEGRATED VIEW (ALL 3 STATEMENTS TOGETHER) */}
        {(activeTab === 'integrated' || activeTab === 'income_statement') && (
          <div>
            <div className="px-5 py-3 bg-sand-100 border-b border-sand-200 font-bold text-xs text-forest-950 uppercase tracking-wider flex items-center justify-between">
              <span>Section I: Income Statement (P&L Projections)</span>
              <span className="font-mono text-sand-500 font-normal">Currency: {project?.baseCurrency || 'USD'}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-sand-200 bg-sand-50 text-sand-700 font-semibold">
                    <th className="p-2.5 font-sans w-72">Line Item</th>
                    {historicalPeriods.map((p) => (
                      <th key={p} className="p-2.5 text-right font-medium text-sand-600">FY{p} (A)</th>
                    ))}
                    {forecastPeriods.map((p) => (
                      <th key={p} className="p-2.5 text-right font-bold text-forest-950 bg-forest-50/40">FY{p} (P)</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200/70 text-sand-900">
                  {/* Revenue */}
                  <tr className="font-bold bg-sand-50/50">
                    <td className="p-2.5 font-sans text-forest-950">Total Revenue</td>
                    {allPeriods.map((p) => (
                      <td key={p} className={`p-2.5 text-right ${forecastPeriods.includes(p) ? 'bg-forest-50/30' : ''}`}>
                        {formatMoney(isStatements[p]?.revenue)}
                      </td>
                    ))}
                  </tr>

                  {/* Growth */}
                  <tr className="text-sand-500 text-[11px] italic">
                    <td className="p-2 pl-6 font-sans">YoY Revenue Growth %</td>
                    {allPeriods.map((p, idx) => {
                      if (idx === 0) return <td key={p} className="p-2 text-right">—</td>;
                      const g = isStatements[p]?.revenueGrowthRate;
                      return <td key={p} className="p-2 text-right font-medium text-forest-700">{formatPercent(g)}</td>;
                    })}
                  </tr>

                  {/* COGS */}
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Cost of Goods Sold (COGS)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.cogs)}
                      </td>
                    ))}
                  </tr>

                  {/* Gross Profit */}
                  <tr className="font-bold bg-sand-100/60 border-t border-sand-300">
                    <td className="p-2.5 font-sans text-forest-950">Gross Profit</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.grossProfit)}
                      </td>
                    ))}
                  </tr>

                  {/* OpEx */}
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Operating Expenses (OpEx)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.operatingExpenses)}
                      </td>
                    ))}
                  </tr>

                  {/* EBITDA */}
                  <tr className="font-bold bg-forest-50/60 text-forest-950 border-t border-forest-300">
                    <td className="p-2.5 font-sans">EBITDA</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.ebitda)}
                      </td>
                    ))}
                  </tr>

                  {/* D&A */}
                  <tr>
                    <td className="p-2.5 pl-6 font-sans flex items-center justify-between">
                      <span>Depreciation & Amortization (D&A)</span>
                      <span className="text-[10px] text-forest-700 font-mono italic pr-2">feeds to CFS</span>
                    </td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.depreciationAmortization)}
                      </td>
                    ))}
                  </tr>

                  {/* EBIT */}
                  <tr className="font-bold bg-sand-50">
                    <td className="p-2.5 font-sans text-forest-950">EBIT (Operating Income)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.ebit)}
                      </td>
                    ))}
                  </tr>

                  {/* Interest */}
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Interest Expense</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.interestExpense)}
                      </td>
                    ))}
                  </tr>

                  {/* Taxes */}
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Income Taxes</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">
                        {formatMoney(isStatements[p]?.taxes)}
                      </td>
                    ))}
                  </tr>

                  {/* Net Income */}
                  <tr className="font-bold bg-sand-100 border-t-2 border-forest-900 text-forest-950">
                    <td className="p-2.5 font-sans flex items-center justify-between">
                      <span>Net Income</span>
                      <span className="text-[10px] text-forest-800 font-mono italic pr-2">feeds Retained Earnings</span>
                    </td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold">
                        {formatMoney(isStatements[p]?.netIncome)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. BALANCE SHEET SECTION */}
        {(activeTab === 'integrated' || activeTab === 'balance_sheet') && (
          <div className="mt-6 border-t-4 border-sand-300">
            <div className="px-5 py-3 bg-sand-100 border-b border-sand-200 font-bold text-xs text-forest-950 uppercase tracking-wider flex items-center justify-between">
              <span>Section II: Balance Sheet Projections</span>
              <span className="font-mono text-sand-500 font-normal">Reconciled: Assets ≡ Liabilities + Equity</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-sand-200 bg-sand-50 text-sand-700 font-semibold">
                    <th className="p-2.5 font-sans w-72">Balance Sheet Line Item</th>
                    {historicalPeriods.map((p) => (
                      <th key={p} className="p-2.5 text-right font-medium text-sand-600">FY{p} (A)</th>
                    ))}
                    {forecastPeriods.map((p) => (
                      <th key={p} className="p-2.5 text-right font-bold text-forest-950 bg-forest-50/40">FY{p} (P)</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200/70 text-sand-900">
                  <tr className="bg-sand-50 font-bold text-forest-900">
                    <td colSpan={allPeriods.length + 1} className="p-2 font-sans uppercase tracking-wider text-[11px]">
                      Assets
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans flex items-center justify-between">
                      <span>Cash & Cash Equivalents</span>
                      <span className="text-[10px] text-forest-700 font-mono italic pr-2">from CFS</span>
                    </td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-semibold text-forest-900">
                        {formatMoney(bsStatements[p]?.cash)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Accounts Receivable</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.accountsReceivable)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Inventory</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.inventory)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Other Current Assets</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.otherCurrentAssets)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans flex items-center justify-between">
                      <span>Property, Plant & Equipment (PP&E)</span>
                      <span className="text-[10px] text-forest-700 font-mono italic pr-2">Beg + CapEx - D&A</span>
                    </td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.ppe)}</td>
                    ))}
                  </tr>
                  <tr className="font-bold bg-sand-100/70 border-t border-sand-300 text-forest-950">
                    <td className="p-2.5 font-sans">Total Assets</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold">{formatMoney(bsStatements[p]?.totalAssets)}</td>
                    ))}
                  </tr>

                  <tr className="bg-sand-50 font-bold text-forest-900">
                    <td colSpan={allPeriods.length + 1} className="p-2 font-sans uppercase tracking-wider text-[11px]">
                      Liabilities & Equity
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Accounts Payable</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.accountsPayable)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Total Debt</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.totalDebt)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Other Liabilities</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.otherLiabilities)}</td>
                    ))}
                  </tr>
                  <tr className="font-bold bg-sand-50">
                    <td className="p-2.5 font-sans">Total Liabilities</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(bsStatements[p]?.totalLiabilities)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans flex items-center justify-between">
                      <span>Shareholders' Equity</span>
                      <span className="text-[10px] text-forest-700 font-mono italic pr-2">Beg Eq + Net Inc - Div</span>
                    </td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-semibold">{formatMoney(bsStatements[p]?.shareholdersEquity)}</td>
                    ))}
                  </tr>
                  <tr className="font-bold bg-sand-100 border-t-2 border-forest-900 text-forest-950">
                    <td className="p-2.5 font-sans">Total Liabilities & Equity</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold">{formatMoney(bsStatements[p]?.totalLiabilitiesAndEquity)}</td>
                    ))}
                  </tr>

                  {/* Balance Check Row */}
                  <tr className="bg-forest-50/60 font-bold text-forest-900 border-t border-forest-300">
                    <td className="p-2.5 font-sans">Check: Assets - (Liabilities + Equity)</td>
                    {allPeriods.map((p) => {
                      const disc = bsStatements[p]?.discrepancy || 0;
                      return (
                        <td key={p} className="p-2.5 text-right font-mono">
                          {Math.abs(disc) <= 0.05 ? (
                            <span className="text-forest-700 font-bold">$0.00 ✓</span>
                          ) : (
                            <span className="text-red-700 font-bold">${disc.toFixed(2)}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. CASH FLOW STATEMENT SECTION */}
        {(activeTab === 'integrated' || activeTab === 'cash_flow') && (
          <div className="mt-6 border-t-4 border-sand-300">
            <div className="px-5 py-3 bg-sand-100 border-b border-sand-200 font-bold text-xs text-forest-950 uppercase tracking-wider flex items-center justify-between">
              <span>Section III: Cash Flow Statement Projections</span>
              <span className="font-mono text-sand-500 font-normal">CFO + CFI + CFF = Net Change in Cash</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-sand-200 bg-sand-50 text-sand-700 font-semibold">
                    <th className="p-2.5 font-sans w-72">Cash Flow Line Item</th>
                    {historicalPeriods.map((p) => (
                      <th key={p} className="p-2.5 text-right font-medium text-sand-600">FY{p} (A)</th>
                    ))}
                    {forecastPeriods.map((p) => (
                      <th key={p} className="p-2.5 text-right font-bold text-forest-950 bg-forest-50/40">FY{p} (P)</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200/70 text-sand-900">
                  <tr className="bg-sand-50 font-bold text-forest-900">
                    <td colSpan={allPeriods.length + 1} className="p-2 font-sans uppercase tracking-wider text-[11px]">
                      Cash Flow from Operations (CFO)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Net Income</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(cfStatements[p]?.netIncome)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">(+) D&A Non-Cash Addback</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(cfStatements[p]?.depreciationAmortization)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">(-) Change in Working Capital (ΔNWC)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(cfStatements[p]?.changeInWorkingCapital)}</td>
                    ))}
                  </tr>
                  <tr className="font-bold bg-sand-50">
                    <td className="p-2.5 font-sans">Cash Flow from Operations (CFO)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold">{formatMoney(cfStatements[p]?.cashFlowFromOperations)}</td>
                    ))}
                  </tr>

                  <tr className="bg-sand-50 font-bold text-forest-900">
                    <td colSpan={allPeriods.length + 1} className="p-2 font-sans uppercase tracking-wider text-[11px]">
                      Cash Flow from Investing (CFI)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">(-) Capital Expenditure (CapEx)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(-Math.abs(cfStatements[p]?.capex || 0))}</td>
                    ))}
                  </tr>
                  <tr className="font-bold bg-sand-50">
                    <td className="p-2.5 font-sans">Cash Flow from Investing (CFI)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold">{formatMoney(cfStatements[p]?.cashFlowFromInvesting)}</td>
                    ))}
                  </tr>

                  <tr className="bg-sand-50 font-bold text-forest-900">
                    <td colSpan={allPeriods.length + 1} className="p-2 font-sans uppercase tracking-wider text-[11px]">
                      Cash Flow from Financing (CFF)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">Debt Issuance / (Repayment)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(cfStatements[p]?.debtIssuanceOrRepayment)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-2.5 pl-6 font-sans">(-) Dividends Paid</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right">{formatMoney(-Math.abs(cfStatements[p]?.dividendsPaid || 0))}</td>
                    ))}
                  </tr>
                  <tr className="font-bold bg-sand-50">
                    <td className="p-2.5 font-sans">Cash Flow from Financing (CFF)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold">{formatMoney(cfStatements[p]?.cashFlowFromFinancing)}</td>
                    ))}
                  </tr>

                  {/* Summary Rows */}
                  <tr className="font-bold bg-forest-50/70 border-t-2 border-forest-800 text-forest-950">
                    <td className="p-2.5 font-sans">Net Change in Cash (CFO + CFI + CFF)</td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold">{formatMoney(cfStatements[p]?.netChangeInCash)}</td>
                    ))}
                  </tr>
                  <tr className="font-bold bg-sand-100 text-forest-950 border-t border-sand-300">
                    <td className="p-2.5 font-sans flex items-center justify-between">
                      <span>Ending Cash Balance</span>
                      <span className="text-[10px] text-forest-800 font-mono italic pr-2">feeds Balance Sheet</span>
                    </td>
                    {allPeriods.map((p) => (
                      <td key={p} className="p-2.5 text-right font-bold text-forest-900">{formatMoney(cfStatements[p]?.endingCash)}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. VISUAL ANALYTICS TAB */}
        {activeTab === 'charts' && (
          <div className="p-6 space-y-6">
            <div className="bg-white p-5 rounded-lg border border-sand-300">
              <h3 className="text-sm font-bold text-forest-950 mb-1 font-sans">
                Revenue & EBITDA Trajectory ($ in Millions)
              </h3>
              <p className="text-xs text-sand-500 mb-4">
                Historical track record juxtaposed against 5-year compound growth projections.
              </p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAE6DD" />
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
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="revenue" name="Total Revenue ($M)" fill="#AEA18E" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ebitda" name="EBITDA ($M)" fill="#26493E" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="ebitdaMargin" name="EBITDA Margin (%)" stroke="#78B2A0" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Financial Ratio Matrix */}
            <div className="bg-sand-50 p-5 rounded-lg border border-sand-300">
              <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider mb-3">
                Key Performance & Credit Metrics
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-sand-300 text-sand-700 font-semibold">
                      <th className="pb-2 font-sans">Metric</th>
                      {allPeriods.map((p) => (
                        <th key={p} className="pb-2 text-right">FY{p}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    <tr>
                      <td className="py-2 font-sans font-medium text-sand-900">Gross Margin %</td>
                      {allPeriods.map((p) => (
                        <td key={p} className="py-2 text-right">{formatPercent(metrics[p]?.grossMargin)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 font-sans font-medium text-sand-900">EBITDA Margin %</td>
                      {allPeriods.map((p) => (
                        <td key={p} className="py-2 text-right font-bold text-forest-900">{formatPercent(metrics[p]?.ebitdaMargin)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 font-sans font-medium text-sand-900">Net Profit Margin %</td>
                      {allPeriods.map((p) => (
                        <td key={p} className="py-2 text-right">{formatPercent(metrics[p]?.netMargin)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 font-sans font-medium text-sand-900">Return on Equity (ROE)</td>
                      {allPeriods.map((p) => (
                        <td key={p} className="py-2 text-right">{formatPercent(metrics[p]?.roe)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 font-sans font-medium text-sand-900">Total Debt / EBITDA (Leverage)</td>
                      {allPeriods.map((p) => {
                        const lev = metrics[p]?.debtToEbitda;
                        return <td key={p} className="py-2 text-right">{lev ? `${lev.toFixed(2)}x` : '—'}</td>;
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Next Actions */}
      <div className="p-6 bg-white rounded-xl border border-sand-300 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-forest-950 font-sans">
            Ready for Institutional DCF Valuation?
          </h3>
          <p className="text-xs text-sand-600 mt-0.5">
            Phase 5 computes Unlevered Free Cash Flows (FCFF), CAPM WACC, Gordon Growth & Exit Multiple Terminal Values, and 2D Sensitivity Tables.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate(`/projects/${projectId}/dcf`)}
          className="bg-forest-900 text-sand-50 hover:bg-forest-800"
        >
          <span>Launch DCF Valuation Engine (Phase 5) &rarr;</span>
        </Button>
      </div>
    </div>
  );
};
