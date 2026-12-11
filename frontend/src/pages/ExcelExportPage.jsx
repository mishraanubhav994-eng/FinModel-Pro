import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  Layers,
  Calculator,
  History,
  ShieldCheck,
  Table,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Info
} from 'lucide-react';
import { exportService } from '../services/exportService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';

export const ExcelExportPage = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [preview, setPreview] = useState(null);
  const [scenario, setScenario] = useState('base');
  const [selectedSheet, setSelectedSheet] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, [projectId, scenario]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [projRes, prevRes] = await Promise.all([
        projectService.getProjectById(projectId),
        exportService.getExportPreview(projectId, scenario)
      ]);

      if (projRes.success && projRes.data?.project) {
        setProject(projRes.data.project);
      }
      if (prevRes.success && prevRes.data?.preview) {
        setPreview(prevRes.data.preview);
      }
    } catch (err) {
      setError(err.message || 'Failed to load export specifications');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      setDownloadSuccess(false);
      setError(null);

      await exportService.downloadWorkbook(
        projectId,
        scenario,
        project?.projectName || 'FinModel_Pro'
      );

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 6000);
    } catch (err) {
      setError(err.message || 'Failed to generate and stream Excel workbook');
    } finally {
      setIsDownloading(false);
    }
  };

  const company = project?.companyId || {};

  const sheetDetails = [
    {
      name: 'Executive Summary',
      tag: 'Cover Page',
      description: 'Mandate title, entity classification, reporting currency, projection horizon, lead analyst, and legal disclaimer.',
      features: ['Engagement metadata', 'Table of contents', 'Scenario descriptor', 'Institutional disclaimer banner']
    },
    {
      name: 'Assumptions',
      tag: 'Model Drivers',
      description: 'Dynamic operational and valuation drivers including Revenue Growth, COGS %, OpEx %, CapEx %, Tax Rate, and WACC parameters.',
      features: ['Revenue & OpEx drivers', 'Working capital ratios', 'WACC & CAPM parameters', 'Terminal multiples']
    },
    {
      name: 'Income Statement',
      tag: 'P&L Statement',
      description: 'Integrated multi-period P&L statement with live dynamic Excel formulas for Gross Profit, EBITDA, EBIT, and Net Income.',
      features: ['Historical & forecast columns', 'Native Excel formulas (=C5-C6)', 'Margin memorandum rows', 'Accounting currency formatting']
    },
    {
      name: 'Balance Sheet',
      tag: 'Financial Position',
      description: 'Formula-linked Balance Sheet roll-forward with zero-plug reconciliation verification (Assets = Liabilities + Equity).',
      features: ['CFS-linked ending cash', 'Working capital roll-forwards', 'PP&E & Retained earnings schedule', 'Live zero-discrepancy formula']
    },
    {
      name: 'Cash Flow',
      tag: 'Cash Flows',
      description: 'Comprehensive cash flow statement covering Operating (CFO), Investing (CFI), and Financing (CFF) activities.',
      features: ['Operating cash flow build', 'CapEx reinvestment deduction', 'Debt financing adjustments', 'Net change in cash']
    },
    {
      name: 'DCF Valuation',
      tag: 'Valuation Suite',
      description: 'Unlevered Free Cash Flow (FCFF), mid-year discounting schedule, Gordon Growth Terminal Value, and Implied Share Price bridge.',
      features: ['FCFF build (NOPAT + D&A - CapEx - ΔNWC)', 'Mid-year discount factors', 'EV to Equity Value waterfall', 'Implied share price per share']
    },
    {
      name: 'Sensitivity Analysis',
      tag: 'Risk Analysis',
      description: 'Two-dimensional sensitivity heatmaps evaluating Implied Share Price against WACC vs. Growth and WACC vs. Exit Multiple.',
      features: ['WACC vs Terminal Growth Rate (g)', 'WACC vs Exit Multiple (EV/EBITDA)', 'Base case highlight', 'Multi-scenario sensitivity']
    },
    {
      name: 'Audit Trail',
      tag: 'Governance',
      description: 'Immutable historical record of parameter updates, recalculations, statement approvals, and user modifications.',
      features: ['UTC timestamps', 'User and role attribution', 'Source engine classification', 'Parameter diff trace']
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-72 bg-sand-200 rounded" />
        <div className="h-64 bg-white border border-sand-300 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-48 bg-white border border-sand-300 rounded-lg" />
          <div className="h-48 bg-white border border-sand-300 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-sand-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1">
            <Link to={`/projects/${projectId}`} className="hover:text-forest-900 transition-colors">
              {project?.projectName || 'Project'}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-sand-400" />
            <span className="text-forest-900 font-bold">Phase 6: Excel Workbook Generation</span>
          </div>
          <h1 className="text-2xl font-bold text-forest-950 font-sans flex items-center gap-2.5">
            <FileSpreadsheet className="h-6 w-6 text-forest-700" />
            <span>Investment Banking Model Export</span>
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Generate and stream audit-ready, formula-linked Microsoft Excel (.xlsx) workbooks.
          </p>
        </div>

        {/* Scenario Toggle */}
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
            variant="secondary"
            size="sm"
            onClick={fetchData}
            title="Refresh Export Metadata"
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

      {downloadSuccess && (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Excel workbook generated and downloaded successfully. An export record has been logged in the audit trail.
            </span>
          </div>
          <Button variant="outline" size="xs" onClick={() => setDownloadSuccess(false)}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Hero Action Card: Download Banner */}
      <div className="bg-gradient-to-br from-forest-950 via-forest-900 to-forest-850 rounded-xl p-6 sm:p-8 text-sand-50 border border-forest-800/80 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-forest-800/80 border border-sand-400/20 text-[11px] font-mono text-sand-300">
              <ShieldCheck className="h-3.5 w-3.5 text-forest-400" />
              <span>Investment Banking Fidelity Standard</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight font-sans">
              Download Institutional Excel Workbook (.xlsx)
            </h2>

            <p className="text-xs sm:text-sm text-sand-300 leading-relaxed">
              Includes integrated Three-Statement projections with native mathematical formulas,
              zero-plug balance sheet check, DCF valuation, sensitivity matrices, and immutable audit logs.
            </p>

            {/* Quality Badges */}
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="px-2.5 py-1 rounded bg-forest-800/60 border border-forest-700/60 text-[11px] font-medium text-sand-200">
                8 Worksheets Included
              </span>
              <span className="px-2.5 py-1 rounded bg-forest-800/60 border border-forest-700/60 text-[11px] font-medium text-sand-200">
                Formula-Linked Cells (=C5-C6)
              </span>
              <span className="px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-700/60 text-[11px] font-medium text-emerald-300">
                Balance Check: $0.00 Reconciled
              </span>
              <span className="px-2.5 py-1 rounded bg-forest-800/60 border border-forest-700/60 text-[11px] font-medium text-sand-200">
                Scenario: {scenario.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Download CTA Button */}
          <div className="shrink-0 flex flex-col items-center sm:items-start lg:items-end gap-2">
            <Button
              variant="primary"
              size="lg"
              className="bg-sand-100 hover:bg-sand-50 text-forest-950 font-bold border-sand-300 px-6 py-3 shadow-lg hover:shadow-xl transition-all"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-forest-900" />
                  <span>Compiling Workbook...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 text-forest-900" />
                  <span>Download Workbook (.xlsx)</span>
                </>
              )}
            </Button>
            <span className="text-[11px] text-sand-400 font-mono">
              Microsoft Excel 2016+ / Office 365 compatible
            </span>
          </div>
        </div>
      </div>

      {/* Workbook Architecture Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Sheet Directory */}
        <div className="lg:col-span-1 bg-white rounded-lg border border-sand-300 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-sand-200 pb-3">
            <h3 className="text-sm font-bold text-forest-950 flex items-center gap-2">
              <Table className="h-4 w-4 text-forest-700" />
              <span>Workbook Directory</span>
            </h3>
            <span className="text-[10px] font-mono font-bold bg-sand-100 text-forest-900 px-2 py-0.5 rounded border border-sand-300">
              8 Tabs
            </span>
          </div>

          <div className="space-y-1.5">
            {sheetDetails.map((sheet, idx) => (
              <button
                key={sheet.name}
                onClick={() => setSelectedSheet(idx)}
                className={`w-full text-left p-3 rounded-md border text-xs transition-all flex items-center justify-between ${
                  selectedSheet === idx
                    ? 'bg-forest-900 text-sand-50 border-forest-950 shadow-xs font-semibold'
                    : 'bg-sand-50 hover:bg-sand-100/80 text-sand-800 border-sand-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] opacity-70">0{idx + 1}.</span>
                    <span>{sheet.name}</span>
                  </div>
                  <span className={`text-[10px] block mt-0.5 ${selectedSheet === idx ? 'text-sand-300' : 'text-sand-500'}`}>
                    {sheet.tag}
                  </span>
                </div>
                <ChevronRight className={`h-3.5 w-3.5 ${selectedSheet === idx ? 'text-sand-300' : 'text-sand-400'}`} />
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-sand-200 text-[11px] text-sand-600 space-y-2">
            <div className="flex items-center justify-between">
              <span>Accounting Format:</span>
              <span className="font-mono font-bold text-sand-900">$#,##0;($#,##0);"-"</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Active Currency:</span>
              <span className="font-mono font-bold text-sand-900">{project?.baseCurrency || 'USD'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Balance Plug:</span>
              <span className="font-mono font-bold text-emerald-700">None ($0.00 Exact)</span>
            </div>
          </div>
        </div>

        {/* Right Column: Sheet Specification Preview */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-sand-300 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-sand-200 pb-3 mb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sand-500 font-semibold">
                  Worksheet Detail Preview
                </span>
                <h3 className="text-base font-bold text-forest-950 font-sans mt-0.5">
                  Sheet 0{selectedSheet + 1}: {sheetDetails[selectedSheet].name}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded bg-forest-50 border border-forest-300 text-forest-900 text-xs font-semibold">
                {sheetDetails[selectedSheet].tag}
              </span>
            </div>

            <p className="text-xs text-sand-700 leading-relaxed mb-6">
              {sheetDetails[selectedSheet].description}
            </p>

            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-sand-600">
                Key Technical Features & Structure
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sheetDetails[selectedSheet].features.map((feat, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg bg-sand-50 border border-sand-200 text-xs text-sand-800 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="h-4 w-4 text-forest-700 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Navigation Footer */}
          <div className="mt-8 pt-4 border-t border-sand-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-sand-500">
              Target Entity: <strong className="text-sand-900">{company.name || 'Apex Global'}</strong> ({company.industry})
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="xs"
                onClick={() => navigate(`/projects/${projectId}/three-statement`)}
              >
                <span>3-Statement Page</span>
                <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
              <Button
                variant="outline"
                size="xs"
                onClick={() => navigate(`/projects/${projectId}/dcf`)}
              >
                <span>DCF Page</span>
                <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
              <Button
                variant="outline"
                size="xs"
                onClick={() => navigate(`/projects/${projectId}/audit`)}
              >
                <span>Audit Logs</span>
                <History className="h-3 w-3 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
