import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FolderKanban,
  Building2,
  Calendar,
  Calculator,
  Upload,
  Layers,
  FileSpreadsheet,
  History,
  Copy,
  Trash2,
  Edit3,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Scale
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

const workflowSteps = [
  { key: 'draft', label: '1. Draft Mandate' },
  { key: 'data_uploaded', label: '2. Financials Uploaded' },
  { key: 'under_review', label: '3. Mapping Approved' },
  { key: 'model_generated', label: '4. Model Generated' },
  { key: 'completed', label: '5. Completed & Audited' }
];

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  // Edit form state
  const [editFormData, setEditFormData] = useState({
    projectName: '',
    status: 'draft',
    forecastYears: 5
  });

  const fetchProjectDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await projectService.getProjectById(id);
      if (res.success && res.data?.project) {
        setProject(res.data.project);
        setEditFormData({
          projectName: res.data.project.projectName,
          status: res.data.project.status,
          forecastYears: res.data.project.forecastYears
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch project details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      setIsSubmittingEdit(true);
      await projectService.updateProject(id, editFormData);
      setIsEditModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      setError(err.message || 'Failed to update project');
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleDuplicate = async () => {
    try {
      const res = await projectService.duplicateProject(id);
      if (res.success && res.data?.project) {
        navigate(`/projects/${res.data.project._id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to duplicate project');
    }
  };

  const handleDelete = async () => {
    try {
      await projectService.deleteProject(id);
      navigate('/projects');
    } catch (err) {
      setError(err.message || 'Failed to delete project');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 bg-sand-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-48 bg-white border border-sand-300 rounded-lg animate-pulse" />
          <div className="h-48 bg-white border border-sand-300 rounded-lg animate-pulse" />
          <div className="h-48 bg-white border border-sand-300 rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="bg-white rounded-lg border border-sand-300 p-12 text-center max-w-lg mx-auto">
        <AlertCircle className="h-10 w-10 text-red-600 mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-sand-900">Project Not Found</h3>
        <p className="text-xs text-sand-500 mt-1">
          This project may have been deleted or you do not have permission to access it.
        </p>
        <Button variant="primary" size="sm" className="mt-4" onClick={() => navigate('/projects')}>
          Return to Projects
        </Button>
      </div>
    );
  }

  const company = project.companyId || {};
  const currentStepIdx = workflowSteps.findIndex((s) => s.key === project.status);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sand-300/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs text-sand-600 font-mono">
            <Link to="/projects" className="hover:text-forest-900 hover:underline">
              Projects
            </Link>
            <span>/</span>
            <span>{project.baseCurrency}</span>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
              {project.projectName}
            </h1>
            <Badge status={project.status}>{project.status.replace('_', ' ')}</Badge>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsEditModalOpen(true)}>
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Mandate</span>
          </Button>

          <Button variant="outline" size="sm" onClick={handleDuplicate}>
            <Copy className="h-3.5 w-3.5" />
            <span>Duplicate</span>
          </Button>

          <button
            onClick={() => setDeleteConfirm(true)}
            className="p-2 rounded-md border border-sand-300 text-sand-500 hover:text-red-700 hover:bg-red-50 transition-colors"
            title="Delete Project"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-700 font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Delete Confirmation Box */}
      {deleteConfirm && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-300 text-xs flex items-center justify-between">
          <div>
            <p className="font-bold text-red-900">Are you sure you want to permanently delete this project?</p>
            <p className="text-red-700 mt-0.5">All generated financial models and audit logs will be permanently removed.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              Confirm Delete
            </Button>
          </div>
        </div>
      )}

      {/* Modeling Workflow Stepper */}
      <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-sand-600 mb-3">
          Modeling Lifecycle Progression
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {workflowSteps.map((step, idx) => {
            const isPassed = idx <= currentStepIdx;
            const isCurrent = idx === currentStepIdx;
            return (
              <div
                key={step.key}
                className={`p-2.5 rounded-md border text-center transition-all ${
                  isCurrent
                    ? 'border-forest-700 bg-forest-900 text-sand-50 font-semibold shadow-xs'
                    : isPassed
                    ? 'border-forest-300 bg-forest-50/70 text-forest-950 font-medium'
                    : 'border-sand-200 bg-sand-50 text-sand-400'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-xs">
                  {isPassed ? (
                    <CheckCircle2 className={`h-3.5 w-3.5 ${isCurrent ? 'text-sand-300' : 'text-forest-700'}`} />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-sand-400" />
                  )}
                  <span className="truncate">{step.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overview Cards: Company Details + Project Scope */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Associated Company Card */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-sand-200 pb-2 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-sand-600 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-forest-700" />
                Target Entity
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sand-100 text-forest-900 border border-sand-300">
                {company.currency}
              </span>
            </div>

            <h3 className="text-base font-bold text-forest-950 font-sans">{company.name}</h3>
            <p className="text-xs text-sand-600 mt-0.5">{company.industry}</p>

            {company.description && (
              <p className="text-xs text-sand-600 mt-3 line-clamp-3 leading-relaxed">
                {company.description}
              </p>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] text-sand-600 space-y-1 font-mono">
            <div>Jurisdiction: <span className="font-semibold text-sand-900">{company.country}</span></div>
            <div>Fiscal Year End: <span className="font-semibold text-sand-900">{company.fiscalYearEnd}</span></div>
          </div>
        </div>

        {/* Modeling Scope Parameters */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-sand-200 pb-2 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-sand-600 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-forest-700" />
                Time Horizon
              </span>
              <span className="text-[10px] font-mono text-sand-500">
                {project.historicalPeriods?.length || 0} Hist / {project.forecastYears} Fwd
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-semibold text-sand-500 uppercase tracking-wider">
                  Historical Periods
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5 font-mono text-xs">
                  {project.historicalPeriods?.map((yr) => (
                    <span key={yr} className="px-2 py-0.5 rounded bg-sand-100 border border-sand-300 text-forest-900 font-semibold">
                      FY{yr}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-sand-500 uppercase tracking-wider">
                  Forecast Duration
                </p>
                <p className="text-sm font-bold text-forest-950 font-mono mt-0.5">
                  {project.forecastYears} Years Projections
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-sand-500 uppercase tracking-wider">
                  Active Modules
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
                  {project.modelTypes?.map((mt) => (
                    <span key={mt} className="px-2 py-0.5 rounded bg-forest-50 border border-forest-300 text-forest-900 capitalize font-medium">
                      {mt.replace('-', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] text-sand-500 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
            <span>Decimal.js Precision Engine Enforced</span>
          </div>
        </div>

        {/* Quick Launchpad */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-sand-200 pb-2 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-sand-600 flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-forest-700" />
                Mandate Status
              </span>
              <span className="text-[10px] font-mono text-sand-500">Ready</span>
            </div>

            <p className="text-xs text-sand-600 leading-relaxed">
              Initiate historical financial statements import or calibrate projection assumptions.
            </p>

            <div className="mt-4 space-y-2">
              <Button
                variant="primary"
                size="sm"
                className="w-full justify-between"
                onClick={() => navigate(`/projects/${id}/upload`)}
              >
                <span>Upload Financials (Phase 3)</span>
                <Upload className="h-3.5 w-3.5" />
              </Button>

              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-between"
                onClick={() => navigate(`/projects/${id}/three-statement`)}
              >
                <span>Three-Statement Engine (Phase 4)</span>
                <Layers className="h-3.5 w-3.5" />
              </Button>

              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-between"
                onClick={() => navigate(`/projects/${id}/dcf`)}
              >
                <span>DCF Valuation (Phase 5)</span>
                <Calculator className="h-3.5 w-3.5" />
              </Button>

              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-between"
                onClick={() => navigate(`/projects/${id}/lbo`)}
              >
                <span>LBO Modeling Engine</span>
                <Scale className="h-3.5 w-3.5" />
              </Button>

              <Button
                variant="primary"
                size="sm"
                className="w-full justify-between bg-forest-900 hover:bg-forest-800 text-sand-50"
                onClick={() => navigate(`/projects/${id}/export`)}
              >
                <span>Excel Model Export (Phase 6)</span>
                <FileSpreadsheet className="h-3.5 w-3.5 text-sand-300" />
              </Button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] text-sand-500">
            Last modified: {new Date(project.updatedAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Project Audit History Section */}
      <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-sand-200 pb-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-forest-950 flex items-center gap-2">
              <History className="h-4 w-4 text-forest-700" />
              <span>Mandate Audit Trail</span>
            </h3>
            <p className="text-xs text-sand-500">Immutable trace of user actions, imports, and recalculations</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-sand-500 bg-sand-100 px-2 py-0.5 rounded border border-sand-200">
              {project.auditLogs?.length || 0} Events Logged
            </span>
            <Button
              variant="outline"
              size="xs"
              onClick={() => navigate(`/projects/${id}/audit`)}
            >
              <span>Full Audit Trail</span>
              <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        </div>

        {(!project.auditLogs || project.auditLogs.length === 0) ? (
          <div className="py-6 text-center text-xs text-sand-500">
            No audit records created yet for this project.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-sand-200 text-sand-600 font-semibold uppercase tracking-wider">
                  <th className="pb-2">Action</th>
                  <th className="pb-2">Field / Detail</th>
                  <th className="pb-2">Source</th>
                  <th className="pb-2">User</th>
                  <th className="pb-2 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {project.auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-sand-50/60">
                    <td className="py-2.5 font-semibold text-sand-900 capitalize">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-forest-700" />
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 text-sand-700">{log.field || log.newValue || '—'}</td>
                    <td className="py-2.5 font-mono text-sand-500">{log.source}</td>
                    <td className="py-2.5 text-sand-800">{log.userId?.name || 'Analyst'}</td>
                    <td className="py-2.5 text-right font-mono text-sand-500">
                      {new Date(log.timestamp).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Project Metadata Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Project Mandate"
      >
        <form onSubmit={handleUpdateProject} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
              Project Name *
            </label>
            <input
              type="text"
              required
              value={editFormData.projectName}
              onChange={(e) => setEditFormData({ ...editFormData, projectName: e.target.value })}
              className="fin-input mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Project Status
              </label>
              <select
                value={editFormData.status}
                onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                className="fin-input mt-1 capitalize"
              >
                <option value="draft">Draft</option>
                <option value="data_uploaded">Data Uploaded</option>
                <option value="under_review">Under Review</option>
                <option value="model_generated">Model Generated</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Forecast Duration
              </label>
              <input
                type="number"
                min="1"
                max="15"
                value={editFormData.forecastYears}
                onChange={(e) => setEditFormData({ ...editFormData, forecastYears: Number(e.target.value) })}
                className="fin-input mt-1 font-mono"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-sand-200 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmittingEdit}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
