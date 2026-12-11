import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  FolderKanban,
  Building2,
  Calendar,
  Layers,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Plus
} from 'lucide-react';
import { companyService } from '../services/companyService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';

export const CreateProjectPage = () => {
  const [searchParams] = useSearchParams();
  const preselectedCompanyId = searchParams.get('companyId') || '';

  const [companies, setCompanies] = useState([]);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Form State
  const [projectName, setProjectName] = useState('');
  const [companyId, setCompanyId] = useState(preselectedCompanyId);
  const [historicalPeriods, setHistoricalPeriods] = useState(['2021', '2022', '2023']);
  const [newPeriodYear, setNewPeriodYear] = useState('');
  const [forecastYears, setForecastYears] = useState(5);
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [modelTypes, setModelTypes] = useState(['three-statement', 'dcf']);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setIsLoadingCompanies(true);
        const res = await companyService.getCompanies();
        if (res.success && res.data) {
          setCompanies(res.data.companies);
          if (preselectedCompanyId) {
            const found = res.data.companies.find((c) => c._id === preselectedCompanyId);
            if (found) {
              setBaseCurrency(found.currency);
              setProjectName(`${found.name} — Valuation & Forecasting Model`);
            }
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load companies');
      } finally {
        setIsLoadingCompanies(false);
      }
    };
    fetchCompanies();
  }, [preselectedCompanyId]);

  const handleCompanyChange = (id) => {
    setCompanyId(id);
    const selected = companies.find((c) => c._id === id);
    if (selected) {
      setBaseCurrency(selected.currency);
      if (!projectName || projectName.includes('Valuation & Forecasting Model')) {
        setProjectName(`${selected.name} — Valuation & Forecasting Model`);
      }
    }
  };

  const handleAddPeriod = () => {
    const trimmed = newPeriodYear.trim();
    if (/^\d{4}$/.test(trimmed) && !historicalPeriods.includes(trimmed)) {
      setHistoricalPeriods([...historicalPeriods, trimmed].sort());
      setNewPeriodYear('');
    }
  };

  const handleRemovePeriod = (period) => {
    if (historicalPeriods.length > 1) {
      setHistoricalPeriods(historicalPeriods.filter((p) => p !== period));
    }
  };

  const toggleModelType = (type) => {
    if (modelTypes.includes(type)) {
      if (modelTypes.length > 1) {
        setModelTypes(modelTypes.filter((t) => t !== type));
      }
    } else {
      setModelTypes([...modelTypes, type]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyId) {
      setError('Please select or create an associated company entity.');
      return;
    }
    if (historicalPeriods.length === 0) {
      setError('At least one historical financial period is required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await projectService.createProject({
        projectName,
        companyId,
        historicalPeriods,
        forecastYears: Number(forecastYears),
        baseCurrency,
        modelTypes
      });

      if (res.success && res.data?.project) {
        navigate(`/projects/${res.data.project._id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to initialize project');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-sand-300/80 pb-5">
        <div>
          <button
            onClick={() => navigate('/projects')}
            className="flex items-center gap-1.5 text-xs text-sand-600 hover:text-forest-900 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
            Configure Financial Model Project
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Define corporate mandate parameters, historical periods, forecast duration, and valuation modules.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Form Card */}
      <div className="bg-white rounded-xl border border-sand-300 p-6 md:p-8 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Entity & Naming */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-forest-950 uppercase tracking-wider pb-2 border-b border-sand-200 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-forest-700" />
              <span>1. Corporate Entity & Project Scope</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                  Associated Company Entity *
                </label>
                {isLoadingCompanies ? (
                  <div className="h-9 bg-sand-100 rounded animate-pulse mt-1" />
                ) : companies.length === 0 ? (
                  <div className="mt-1 p-2.5 rounded-md border border-sand-300 bg-sand-50 text-xs text-sand-700 flex items-center justify-between">
                    <span>No companies available.</span>
                    <Link to="/companies" className="text-forest-800 font-semibold underline">
                      Add company first
                    </Link>
                  </div>
                ) : (
                  <select
                    required
                    value={companyId}
                    onChange={(e) => handleCompanyChange(e.target.value)}
                    className="fin-input mt-1"
                  >
                    <option value="">Select a company entity...</option>
                    {companies.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.currency}) — {c.industry}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                  Base Reporting Currency
                </label>
                <input
                  type="text"
                  required
                  value={baseCurrency}
                  onChange={(e) => setBaseCurrency(e.target.value.toUpperCase())}
                  className="fin-input mt-1 uppercase font-mono"
                  placeholder="USD"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Project Mandate Title *
              </label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Apex Logistics — 2026 M&A Valuation Model"
                className="fin-input mt-1"
              />
            </div>
          </div>

          {/* Section 2: Time Horizon Configuration */}
          <div className="space-y-4 pt-4 border-t border-sand-200">
            <h2 className="text-xs font-bold text-forest-950 uppercase tracking-wider pb-2 border-b border-sand-200 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-forest-700" />
              <span>2. Historical & Forecasting Timeline</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Historical Fiscal Periods (Audited / Reported)
              </label>
              <p className="text-[11px] text-sand-500 mt-0.5 mb-2">
                Specify the fiscal periods you plan to import statements for.
              </p>

              <div className="flex flex-wrap items-center gap-2 mb-2">
                {historicalPeriods.map((period) => (
                  <span
                    key={period}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-semibold bg-sand-100 text-forest-950 border border-sand-300"
                  >
                    <span>FY{period}</span>
                    {historicalPeriods.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePeriod(period)}
                        className="text-sand-400 hover:text-red-700 ml-1"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 max-w-xs">
                <input
                  type="text"
                  maxLength={4}
                  value={newPeriodYear}
                  onChange={(e) => setNewPeriodYear(e.target.value)}
                  placeholder="Add year (e.g. 2020)"
                  className="fin-input font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddPeriod}
                  className="px-3 py-2 rounded-md bg-sand-200 hover:bg-sand-300 text-xs font-semibold text-sand-900 border border-sand-300 shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                  Forecast Duration (Projections Horizon)
                </label>
                <span className="text-xs font-mono font-bold text-forest-900">
                  {forecastYears} Years Projections
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={forecastYears}
                onChange={(e) => setForecastYears(e.target.value)}
                className="w-full mt-2 accent-forest-800 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-sand-500 font-mono mt-1">
                <span>1 Year</span>
                <span>3 Years</span>
                <span>5 Years (Standard)</span>
                <span>7 Years</span>
                <span>10 Years</span>
              </div>
            </div>
          </div>

          {/* Section 3: Model Types */}
          <div className="space-y-4 pt-4 border-t border-sand-200">
            <h2 className="text-xs font-bold text-forest-950 uppercase tracking-wider pb-2 border-b border-sand-200 flex items-center gap-2">
              <Layers className="h-4 w-4 text-forest-700" />
              <span>3. Financial Modeling Modules</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Three-Statement */}
              <div
                onClick={() => toggleModelType('three-statement')}
                className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                  modelTypes.includes('three-statement')
                    ? 'border-forest-700 bg-forest-50/70 shadow-xs ring-1 ring-forest-700'
                    : 'border-sand-300 bg-white hover:bg-sand-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-forest-950">Three-Statement</span>
                  {modelTypes.includes('three-statement') && (
                    <CheckCircle2 className="h-4 w-4 text-forest-700" />
                  )}
                </div>
                <p className="text-[11px] text-sand-600 mt-1 leading-relaxed">
                  Interconnected P&L, Balance Sheet, and Cash Flow with dynamic reconciliation.
                </p>
              </div>

              {/* DCF Valuation */}
              <div
                onClick={() => toggleModelType('dcf')}
                className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                  modelTypes.includes('dcf')
                    ? 'border-forest-700 bg-forest-50/70 shadow-xs ring-1 ring-forest-700'
                    : 'border-sand-300 bg-white hover:bg-sand-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-forest-950">DCF Valuation</span>
                  {modelTypes.includes('dcf') && (
                    <CheckCircle2 className="h-4 w-4 text-forest-700" />
                  )}
                </div>
                <p className="text-[11px] text-sand-600 mt-1 leading-relaxed">
                  FCFF, WACC calculation, Gordon Growth, Exit Multiples, & sensitivity tables.
                </p>
              </div>

              {/* LBO Model */}
              <div
                onClick={() => toggleModelType('lbo')}
                className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                  modelTypes.includes('lbo')
                    ? 'border-forest-700 bg-forest-50/70 shadow-xs ring-1 ring-forest-700'
                    : 'border-sand-300 bg-white hover:bg-sand-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-forest-950">LBO Model</span>
                  {modelTypes.includes('lbo') && (
                    <CheckCircle2 className="h-4 w-4 text-forest-700" />
                  )}
                </div>
                <p className="text-[11px] text-sand-600 mt-1 leading-relaxed">
                  Sources & uses, debt schedules, returns sensitivity (IRR, MOIC).
                </p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-sand-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => navigate('/projects')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
            >
              Initialize Financial Workspace &rarr;
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
