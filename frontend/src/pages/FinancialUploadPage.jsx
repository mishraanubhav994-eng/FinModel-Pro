import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Trash2,
  RefreshCw,
  Layers,
  HelpCircle,
  FileText,
  Clock,
  Download,
  ShieldCheck,
  Building2,
  Calendar
} from 'lucide-react';
import { fileService } from '../services/fileService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

const STANDARD_CATEGORIES = [
  // Income Statement
  { key: 'revenue', label: 'Revenue / Net Sales', statement: 'Income Statement' },
  { key: 'cogs', label: 'Cost of Goods Sold (COGS)', statement: 'Income Statement' },
  { key: 'gross_profit', label: 'Gross Profit', statement: 'Income Statement' },
  { key: 'operating_expenses', label: 'Operating Expenses (OpEx)', statement: 'Income Statement' },
  { key: 'ebitda', label: 'EBITDA', statement: 'Income Statement' },
  { key: 'depreciation_amortization', label: 'Depreciation & Amortization (D&A)', statement: 'Income Statement' },
  { key: 'ebit', label: 'EBIT / Operating Income', statement: 'Income Statement' },
  { key: 'interest_expense', label: 'Interest Expense', statement: 'Income Statement' },
  { key: 'taxes', label: 'Income Taxes', statement: 'Income Statement' },
  { key: 'net_income', label: 'Net Income / Net Profit', statement: 'Income Statement' },

  // Balance Sheet
  { key: 'cash', label: 'Cash & Cash Equivalents', statement: 'Balance Sheet' },
  { key: 'accounts_receivable', label: 'Accounts Receivable', statement: 'Balance Sheet' },
  { key: 'inventory', label: 'Inventory', statement: 'Balance Sheet' },
  { key: 'other_current_assets', label: 'Other Current Assets', statement: 'Balance Sheet' },
  { key: 'ppe', label: 'Property, Plant & Equipment (PP&E)', statement: 'Balance Sheet' },
  { key: 'total_assets', label: 'Total Assets', statement: 'Balance Sheet' },
  { key: 'accounts_payable', label: 'Accounts Payable', statement: 'Balance Sheet' },
  { key: 'short_term_debt', label: 'Short-Term Debt', statement: 'Balance Sheet' },
  { key: 'long_term_debt', label: 'Long-Term Debt', statement: 'Balance Sheet' },
  { key: 'other_liabilities', label: 'Other Liabilities', statement: 'Balance Sheet' },
  { key: 'total_liabilities', label: 'Total Liabilities', statement: 'Balance Sheet' },
  { key: 'shareholders_equity', label: "Shareholders' Equity", statement: 'Balance Sheet' },

  // Cash Flow
  { key: 'capex', label: 'Capital Expenditure (CapEx)', statement: 'Cash Flow' },
  { key: 'working_capital_change', label: 'Change in Working Capital (ΔNWC)', statement: 'Cash Flow' },
  { key: 'cash_flow_operations', label: 'Cash Flow from Operations (CFO)', statement: 'Cash Flow' },
  { key: 'cash_flow_investing', label: 'Cash Flow from Investing (CFI)', statement: 'Cash Flow' },
  { key: 'cash_flow_financing', label: 'Cash Flow from Financing (CFF)', statement: 'Cash Flow' },
  { key: 'net_change_cash', label: 'Net Change in Cash', statement: 'Cash Flow' },
  { key: 'none', label: '— Ignore / Do Not Map —', statement: 'Unmapped' }
];

export const FinancialUploadPage = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [project, setProject] = useState(null);
  const [activeStep, setActiveStep] = useState(1); // 1: Upload, 2: Map, 3: Reconcile & Preview
  const [isUploading, setIsUploading] = useState(false);
  const [isSavingMappings, setIsSavingMappings] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // File & Mapping state
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [currentFileId, setCurrentFileId] = useState(null);
  const [currentFileName, setCurrentFileName] = useState('');
  const [detectedPeriods, setDetectedPeriods] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [previewData, setPreviewData] = useState(null);

  const loadProjectAndFiles = async () => {
    try {
      const [projRes, filesRes] = await Promise.all([
        projectService.getProjectById(projectId),
        fileService.getProjectFiles(projectId)
      ]);

      if (projRes.success && projRes.data?.project) {
        setProject(projRes.data.project);
      }
      if (filesRes.success && filesRes.data?.files) {
        setUploadedFiles(filesRes.data.files);
        if (filesRes.data.files.length > 0 && !currentFileId) {
          const latest = filesRes.data.files[0];
          setCurrentFileId(latest._id);
          setCurrentFileName(latest.fileName);
          loadExistingFilePreview(latest._id);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load project details');
    }
  };

  useEffect(() => {
    loadProjectAndFiles();
  }, [projectId]);

  const loadExistingFilePreview = async (fileId) => {
    try {
      const res = await fileService.getFilePreview(fileId);
      if (res.success && res.data) {
        setCurrentFileId(res.data.fileId);
        setCurrentFileName(res.data.fileName);
        setDetectedPeriods(res.data.detectedPeriods || []);
        setMappings(res.data.mappings || []);
      }
    } catch (err) {
      console.error('Error loading preview:', err);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadAndProcessFile(file);
  };

  const uploadAndProcessFile = async (file) => {
    try {
      setIsUploading(true);
      setError(null);
      setSuccessMsg(null);

      const res = await fileService.uploadFile(projectId, file);
      if (res.success && res.data) {
        setCurrentFileId(res.data.fileId);
        setCurrentFileName(res.data.fileName);
        setDetectedPeriods(res.data.detectedPeriods || []);
        setMappings(res.data.mappings || []);
        setActiveStep(2); // Advance to mapping step
        setSuccessMsg(`Successfully uploaded and parsed "${file.name}" with ${res.data.detectedPeriods.length} detected periods.`);
        loadProjectAndFiles();
      }
    } catch (err) {
      setError(err.message || 'File upload failed. Ensure the workbook contains valid financial statement sheets.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Sample CSV generator for instant 1-click evaluation
  const handleLoadSampleData = async () => {
    const sampleCsv = [
      'Line Item,2021,2022,2023',
      'Total Revenue,42500000,48200000,55400000',
      'Cost of Goods Sold,25500000,28920000,32680000',
      'Gross Profit,17000000,19280000,22720000',
      'Operating Expenses,8100000,8680000,9970000',
      'EBITDA,8900000,10600000,12750000',
      'Depreciation & Amortization,2100000,2400000,2800000',
      'Operating Income (EBIT),6800000,8200000,9950000',
      'Interest Expense,850000,900000,920000',
      'Income Taxes,1250000,1530000,1890000',
      'Net Income,4700000,5770000,7140000',
      'Cash and Cash Equivalents,6800000,7400000,8900000',
      'Accounts Receivable,5200000,5900000,6800000',
      'Inventory,4300000,4900000,5600000',
      'Other Current Assets,1100000,1200000,1350000',
      'Property Plant and Equipment,24500000,27200000,30100000',
      'Total Assets,41900000,46600000,52750000',
      'Accounts Payable,4800000,5300000,6100000',
      'Long-Term Debt,12500000,13200000,13900000',
      'Other Liabilities,2100000,2300000,2550000',
      'Total Liabilities,19400000,20800000,22550000',
      "Shareholders' Equity,22500000,25800000,30200000",
      'Capital Expenditure (CapEx),3500000,3800000,4200000',
      'Change in Working Capital,800000,950000,1100000'
    ].join('\n');

    const blob = new Blob([sampleCsv], { type: 'text/csv' });
    const sampleFile = new File([blob], `${project?.projectName || 'Institutional'}_Sample_Financials.csv`, { type: 'text/csv' });
    await uploadAndProcessFile(sampleFile);
  };

  const handleMappingChange = (index, newCategory) => {
    const updated = [...mappings];
    const cat = STANDARD_CATEGORIES.find((c) => c.key === newCategory);
    updated[index] = {
      ...updated[index],
      targetCategory: newCategory,
      statementType: cat ? cat.statement.toLowerCase().replace(' ', '_') : 'income_statement',
      confirmed: true,
      confidence: newCategory === 'none' ? 'unmapped' : 'high'
    };
    setMappings(updated);
  };

  const handleSaveMappingsAndPreview = async () => {
    try {
      setIsSavingMappings(true);
      setError(null);

      // Save mapping changes
      await fileService.saveMappings(projectId, currentFileId, mappings);

      // Fetch normalized preview
      const previewRes = await fileService.getProjectFinancials(projectId);
      if (previewRes.success && previewRes.data) {
        setPreviewData(previewRes.data);
        setActiveStep(3); // Advance to preview & reconcile
      }
    } catch (err) {
      setError(err.message || 'Failed to save mappings and generate preview');
    } finally {
      setIsSavingMappings(false);
    }
  };

  const handleApproveAndCommit = async () => {
    try {
      setIsApproving(true);
      setError(null);

      const res = await fileService.approveFinancials(projectId, currentFileId);
      if (res.success) {
        navigate(`/projects/${projectId}/financials`);
      }
    } catch (err) {
      setError(err.message || 'Failed to approve financial statements');
    } finally {
      setIsApproving(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    try {
      await fileService.deleteFile(fileId);
      loadProjectAndFiles();
      if (currentFileId === fileId) {
        setCurrentFileId(null);
        setMappings([]);
        setActiveStep(1);
      }
    } catch (err) {
      setError(err.message || 'Failed to delete file');
    }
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
            <span>Import Historical Financials</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
            Financial Data Import & Normalization
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Upload client financial statements (.xlsx, .xls, .csv), standardize row classifications to GAAP/IFRS, and reconcile balance checks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleLoadSampleData}
            isLoading={isUploading}
            title="Upload a pre-built 3-year reconciled statement file"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Load Sample Financials</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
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

      {/* 4-Stage Step Wizard */}
      <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs">
        <div className="grid grid-cols-3 gap-2">
          {/* Step 1 */}
          <button
            onClick={() => setActiveStep(1)}
            className={`p-3 rounded-md text-left transition-all border ${
              activeStep === 1
                ? 'border-forest-700 bg-forest-900 text-sand-50 font-semibold shadow-xs'
                : 'border-sand-200 bg-sand-50 text-sand-700 hover:bg-sand-100'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider font-mono opacity-80">Step 1</div>
            <div className="text-xs font-bold mt-0.5">Upload Statements</div>
          </button>

          {/* Step 2 */}
          <button
            onClick={() => mappings.length > 0 && setActiveStep(2)}
            disabled={mappings.length === 0}
            className={`p-3 rounded-md text-left transition-all border ${
              activeStep === 2
                ? 'border-forest-700 bg-forest-900 text-sand-50 font-semibold shadow-xs'
                : mappings.length > 0
                ? 'border-sand-200 bg-sand-50 text-sand-700 hover:bg-sand-100'
                : 'border-sand-200 bg-sand-50/50 text-sand-400 cursor-not-allowed'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider font-mono opacity-80">Step 2</div>
            <div className="text-xs font-bold mt-0.5">Map Line Items ({mappings.length})</div>
          </button>

          {/* Step 3 */}
          <button
            onClick={() => previewData && setActiveStep(3)}
            disabled={!previewData}
            className={`p-3 rounded-md text-left transition-all border ${
              activeStep === 3
                ? 'border-forest-700 bg-forest-900 text-sand-50 font-semibold shadow-xs'
                : previewData
                ? 'border-sand-200 bg-sand-50 text-sand-700 hover:bg-sand-100'
                : 'border-sand-200 bg-sand-50/50 text-sand-400 cursor-not-allowed'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider font-mono opacity-80">Step 3</div>
            <div className="text-xs font-bold mt-0.5">Reconcile & Approve</div>
          </button>
        </div>
      </div>

      {/* STEP 1: FILE INGESTION DROPZONE */}
      {activeStep === 1 && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border-2 border-dashed border-sand-300 p-8 sm:p-12 text-center hover:border-forest-700/60 transition-colors bg-sand-50/40">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />

            <div className="h-14 w-14 rounded-2xl bg-forest-100 text-forest-900 mx-auto flex items-center justify-center mb-4 border border-forest-300">
              <Upload className="h-6 w-6 text-forest-800" />
            </div>

            <h3 className="text-base font-bold text-forest-950 font-sans">
              Upload Historical Financial Statements
            </h3>
            <p className="text-xs text-sand-600 mt-1.5 max-w-md mx-auto leading-relaxed">
              Drag & drop your multi-tab Excel workbook or CSV statements. FinModel Pro automatically extracts fiscal periods and classifies line items.
            </p>

            <div className="mt-5 flex items-center justify-center gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={() => fileInputRef.current?.click()}
                isLoading={isUploading}
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Select .xlsx / .csv File</span>
              </Button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-6 text-[11px] text-sand-500 font-mono">
              <span>Supported: .xlsx, .xls, .csv</span>
              <span>•</span>
              <span>Max Size: 15MB</span>
              <span>•</span>
              <span>Multi-period auto-detection</span>
            </div>
          </div>

          {/* Uploaded Files Table */}
          {uploadedFiles.length > 0 && (
            <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
              <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider mb-3">
                Uploaded Workbooks History
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-sand-200 text-sand-600 font-semibold uppercase tracking-wider">
                      <th className="pb-2">File Name</th>
                      <th className="pb-2">Format</th>
                      <th className="pb-2">Size</th>
                      <th className="pb-2">Detected Periods</th>
                      <th className="pb-2">Uploaded</th>
                      <th className="pb-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-100">
                    {uploadedFiles.map((f) => (
                      <tr key={f._id} className="hover:bg-sand-50/60">
                        <td className="py-2.5 font-semibold text-sand-900 flex items-center gap-2">
                          <FileSpreadsheet className="h-4 w-4 text-forest-700 shrink-0" />
                          <span className="truncate max-w-xs">{f.fileName}</span>
                        </td>
                        <td className="py-2.5 uppercase font-mono text-sand-600">{f.fileType}</td>
                        <td className="py-2.5 font-mono text-sand-600">{(f.fileSize / 1024).toFixed(1)} KB</td>
                        <td className="py-2.5 font-mono text-forest-800 font-medium">
                          {f.detectedPeriods?.join(', ') || '—'}
                        </td>
                        <td className="py-2.5 font-mono text-sand-500">
                          {new Date(f.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-2.5 text-right space-x-2">
                          <button
                            onClick={() => {
                              setCurrentFileId(f._id);
                              setCurrentFileName(f.fileName);
                              loadExistingFilePreview(f._id).then(() => setActiveStep(2));
                            }}
                            className="text-xs font-semibold text-forest-700 hover:text-forest-950 underline"
                          >
                            Open Mapping &rarr;
                          </button>
                          <button
                            onClick={() => handleDeleteFile(f._id)}
                            className="p-1 rounded text-sand-400 hover:text-red-700"
                            title="Delete file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: INTERACTIVE CATEGORY MAPPING */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-forest-800 font-semibold">
                <FileSpreadsheet className="h-4 w-4 text-forest-700" />
                <span>{currentFileName}</span>
              </div>
              <h2 className="text-base font-bold text-forest-950 mt-1 font-sans">
                Standardize Financial Line Items
              </h2>
              <p className="text-xs text-sand-600 mt-0.5">
                Review automated GAAP / IFRS category classifications. You can override any row to match your target financial taxonomy.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setActiveStep(1)}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Files</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveMappingsAndPreview}
                isLoading={isSavingMappings}
              >
                <span>Save Mappings & Reconcile</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>

          {/* Mappings Table */}
          <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
            <div className="px-5 py-3 bg-sand-100/70 border-b border-sand-200 flex items-center justify-between text-xs text-sand-700">
              <span className="font-semibold uppercase tracking-wider">
                Extracted Line Items ({mappings.length} items detected)
              </span>
              <span className="font-mono text-sand-500">
                Periods: {detectedPeriods.map(p => `FY${p}`).join(', ')}
              </span>
            </div>

            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-sand-100 z-10 border-b border-sand-300">
                  <tr className="text-sand-700 font-semibold uppercase tracking-wider">
                    <th className="p-3 w-1/3">Raw Spreadsheet Label</th>
                    <th className="p-3 w-1/4">Confidence</th>
                    <th className="p-3">Standard Financial Category Assignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200">
                  {mappings.map((m, idx) => (
                    <tr key={idx} className="hover:bg-sand-50/80 transition-colors">
                      <td className="p-3 font-semibold text-sand-900 font-mono">
                        {m.sourceLabel}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-bold ${
                            m.confidence === 'high'
                              ? 'bg-forest-100 text-forest-900 border border-forest-300'
                              : m.confidence === 'medium'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-sand-200 text-sand-700 border border-sand-300'
                          }`}
                        >
                          {m.confidence} confidence
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          value={m.targetCategory || 'none'}
                          onChange={(e) => handleMappingChange(idx, e.target.value)}
                          className="w-full rounded-md border border-sand-300 bg-white px-2.5 py-1.5 text-xs text-sand-900 focus:border-forest-700 focus:outline-none focus:ring-1 focus:ring-forest-700 font-sans"
                        >
                          <optgroup label="Income Statement">
                            {STANDARD_CATEGORIES.filter(c => c.statement === 'Income Statement').map(c => (
                              <option key={c.key} value={c.key}>{c.label}</option>
                            ))}
                          </optgroup>
                          <optgroup label="Balance Sheet">
                            {STANDARD_CATEGORIES.filter(c => c.statement === 'Balance Sheet').map(c => (
                              <option key={c.key} value={c.key}>{c.label}</option>
                            ))}
                          </optgroup>
                          <optgroup label="Cash Flow Statement">
                            {STANDARD_CATEGORIES.filter(c => c.statement === 'Cash Flow').map(c => (
                              <option key={c.key} value={c.key}>{c.label}</option>
                            ))}
                          </optgroup>
                          <optgroup label="Ignore / Do Not Map">
                            <option value="none">— Ignore / Do Not Map —</option>
                          </optgroup>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-sand-50 border-t border-sand-200 flex items-center justify-between">
              <span className="text-xs text-sand-500">
                Ensure essential categories (Revenue, COGS, Total Assets, Total Liabilities, Equity) are assigned.
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveMappingsAndPreview}
                isLoading={isSavingMappings}
              >
                <span>Save Mappings & Generate Statement Preview &rarr;</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: RECONCILIATION AUDIT & NORMALIZED STATEMENT PREVIEW */}
      {activeStep === 3 && previewData && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-forest-950 font-sans flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-forest-700" />
                <span>Financial Reconciliation & Statement Preview</span>
              </h2>
              <p className="text-xs text-sand-600 mt-0.5">
                Confirm normalized historical data before committing to the institutional database.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setActiveStep(2)}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Adjust Mappings</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleApproveAndCommit}
                isLoading={isApproving}
                className="bg-forest-900 text-sand-50 hover:bg-forest-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Approve & Commit Historicals</span>
              </Button>
            </div>
          </div>

          {/* Reconciliation Audit Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {previewData.validations?.map((val) => (
              <div
                key={val.period}
                className={`p-4 rounded-lg border shadow-2xs ${
                  val.isBalanced
                    ? 'bg-forest-50/60 border-forest-300'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-forest-950">
                    FY{val.period} Audit
                  </span>
                  {val.isBalanced ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-800">
                      <CheckCircle2 className="h-3.5 w-3.5 text-forest-700" />
                      Balanced
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                      Imbalance
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-sand-700">
                    <span>Total Assets:</span>
                    <span className="font-bold text-sand-900">${val.effectiveAssets?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex justify-between text-sand-700">
                    <span>Liabilities + Equity:</span>
                    <span className="font-bold text-sand-900">${val.effectiveLiabAndEquity?.toLocaleString() || 0}</span>
                  </div>
                  {val.balanceDiscrepancy !== 0 && (
                    <div className="flex justify-between text-red-700 pt-1 border-t border-amber-200">
                      <span>Discrepancy:</span>
                      <span className="font-bold">${val.balanceDiscrepancy?.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {val.warnings?.length > 0 && (
                  <div className="mt-2 text-[10px] text-amber-800 space-y-0.5">
                    {val.warnings.map((w, wi) => (
                      <p key={wi}>• {w}</p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Income Statement Table Preview */}
          <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
            <div className="px-5 py-3 bg-sand-100 border-b border-sand-200 font-bold text-xs text-forest-950 uppercase tracking-wider flex items-center justify-between">
              <span>Normalized Income Statement</span>
              <span className="font-mono text-sand-500 font-normal">Currency: {project?.baseCurrency || 'USD'}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-sand-200 bg-sand-50 text-sand-700 font-semibold">
                    <th className="p-2.5 font-sans">Line Item</th>
                    {previewData.periods?.map((p) => (
                      <th key={p} className="p-2.5 text-right font-bold text-forest-950">FY{p}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-100 text-sand-900">
                  {['revenue', 'cogs', 'gross_profit', 'operating_expenses', 'ebitda', 'depreciation_amortization', 'ebit', 'interest_expense', 'taxes', 'net_income'].map((catKey) => {
                    const catInfo = STANDARD_CATEGORIES.find(c => c.key === catKey);
                    const isBold = ['revenue', 'gross_profit', 'ebitda', 'ebit', 'net_income'].includes(catKey);
                    return (
                      <tr key={catKey} className={`hover:bg-sand-50/60 ${isBold ? 'font-bold bg-sand-50/40 text-forest-950' : ''}`}>
                        <td className="p-2.5 font-sans">{catInfo?.label || catKey}</td>
                        {previewData.periods?.map((p) => {
                          const val = previewData.statements?.income_statement?.[p]?.[catKey];
                          return (
                            <td key={p} className="p-2.5 text-right">
                              {val !== undefined ? `$${Number(val).toLocaleString()}` : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Balance Sheet Table Preview */}
          <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
            <div className="px-5 py-3 bg-sand-100 border-b border-sand-200 font-bold text-xs text-forest-950 uppercase tracking-wider flex items-center justify-between">
              <span>Normalized Balance Sheet</span>
              <span className="font-mono text-sand-500 font-normal">Assets = Liabilities + Equity Check</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-sand-200 bg-sand-50 text-sand-700 font-semibold">
                    <th className="p-2.5 font-sans">Line Item</th>
                    {previewData.periods?.map((p) => (
                      <th key={p} className="p-2.5 text-right font-bold text-forest-950">FY{p}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-100 text-sand-900">
                  {['cash', 'accounts_receivable', 'inventory', 'other_current_assets', 'ppe', 'total_assets', 'accounts_payable', 'short_term_debt', 'long_term_debt', 'other_liabilities', 'total_liabilities', 'shareholders_equity'].map((catKey) => {
                    const catInfo = STANDARD_CATEGORIES.find(c => c.key === catKey);
                    const isBold = ['total_assets', 'total_liabilities', 'shareholders_equity'].includes(catKey);
                    return (
                      <tr key={catKey} className={`hover:bg-sand-50/60 ${isBold ? 'font-bold bg-sand-50/40 text-forest-950' : ''}`}>
                        <td className="p-2.5 font-sans">{catInfo?.label || catKey}</td>
                        {previewData.periods?.map((p) => {
                          const val = previewData.statements?.balance_sheet?.[p]?.[catKey];
                          return (
                            <td key={p} className="p-2.5 text-right">
                              {val !== undefined ? `$${Number(val).toLocaleString()}` : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Approval Action Bar */}
          <div className="p-6 bg-forest-950 text-sand-50 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-sand-100">Ready to Commit Approved Statements?</h3>
              <p className="text-xs text-sand-400 mt-0.5">
                Approving will lock the historical baseline into MongoDB and unlock the Three-Statement Projection engine.
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={handleApproveAndCommit}
              isLoading={isApproving}
              className="bg-forest-800 text-sand-50 hover:bg-forest-700 border border-sand-400/40 px-6"
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              <span>Approve & Save Historical Statements &rarr;</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
