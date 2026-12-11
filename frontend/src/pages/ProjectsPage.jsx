import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  Search,
  Copy,
  Trash2,
  ArrowRight,
  Calculator,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

const statusTabs = [
  { id: 'all', label: 'All Projects' },
  { id: 'draft', label: 'Draft' },
  { id: 'data_uploaded', label: 'Data Uploaded' },
  { id: 'under_review', label: 'Under Review' },
  { id: 'model_generated', label: 'Model Generated' },
  { id: 'completed', label: 'Completed' }
];

export const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await projectService.getProjects({
        status: selectedStatus,
        search
      });
      if (res.success && res.data) {
        setProjects(res.data.projects);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch projects');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects();
    }, 250);
    return () => clearTimeout(timer);
  }, [selectedStatus, search]);

  const handleDuplicate = async (id, e) => {
    e.stopPropagation();
    try {
      setActionLoadingId(id);
      const res = await projectService.duplicateProject(id);
      if (res.success && res.data?.project) {
        fetchProjects();
      }
    } catch (err) {
      setError(err.message || 'Failed to duplicate project');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      setActionLoadingId(id);
      await projectService.deleteProject(id);
      setDeleteConfirmId(null);
      fetchProjects();
    } catch (err) {
      setError(err.message || 'Failed to delete project');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-sand-300/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
            Financial Modeling Projects
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Active corporate advisory engagements, three-statement projection files, and DCF valuation workspaces.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => navigate('/projects/new')}>
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </Button>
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

      {/* Filter Tabs and Search */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-sand-300">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-t-md transition-all shrink-0 ${
                selectedStatus === tab.id
                  ? 'bg-forest-900 text-sand-50 font-semibold shadow-xs'
                  : 'text-sand-700 hover:text-forest-900 hover:bg-sand-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 bg-white p-3.5 rounded-lg border border-sand-300 shadow-xs">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-sand-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project or mandate name..."
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-md border border-sand-300 bg-sand-50/50 text-sand-900 placeholder-sand-400 focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
            />
          </div>

          <span className="text-xs text-sand-500 font-mono">
            {projects.length} {projects.length === 1 ? 'mandate' : 'mandates'}
          </span>
        </div>
      </div>

      {/* Projects List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white border border-sand-300 rounded-lg p-5 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-lg border border-sand-300 p-12 text-center">
          <FolderKanban className="h-10 w-10 text-sand-400 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-sand-900">No financial models found</h3>
          <p className="text-xs text-sand-500 mt-1 max-w-sm mx-auto">
            {search || selectedStatus !== 'all'
              ? 'No projects match your current filters.'
              : 'Create a financial model project to begin linking historical statements and running valuations.'}
          </p>
          <Button
            variant="primary"
            size="sm"
            className="mt-4"
            onClick={() => navigate('/projects/new')}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create New Project</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/projects/${p._id}`)}
              className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs hover:border-forest-700/60 transition-all cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-bold text-forest-950 font-sans truncate group-hover:text-forest-800">
                    {p.projectName}
                  </h3>
                  <Badge status={p.status}>
                    {p.status.replace('_', ' ')}
                  </Badge>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-sand-600">
                  <span className="font-medium text-sand-900">
                    {p.companyId?.name || 'Unassigned Company'}
                  </span>
                  <span className="text-sand-300">•</span>
                  <span className="font-mono text-sand-700 font-semibold">
                    {p.baseCurrency}
                  </span>
                  <span className="text-sand-300">•</span>
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="h-3 w-3 text-sand-400" />
                    Hist: {p.historicalPeriods?.join(', ')}
                  </span>
                  <span className="text-sand-300">•</span>
                  <span className="flex items-center gap-1 font-mono">
                    <Calculator className="h-3 w-3 text-sand-400" />
                    {p.forecastYears}y Forecast
                  </span>
                </div>
              </div>

              {/* Actions Area */}
              <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-sand-200">
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => handleDuplicate(p._id, e)}
                    disabled={actionLoadingId === p._id}
                    className="p-2 rounded text-sand-600 hover:text-forest-900 hover:bg-sand-100 transition-colors"
                    title="Duplicate Project"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteConfirmId(p._id);
                    }}
                    disabled={actionLoadingId === p._id}
                    className="p-2 rounded text-sand-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                    title="Delete Project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/projects/${p._id}`);
                  }}
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </div>

              {/* Inline Delete Confirmation */}
              {deleteConfirmId === p._id && (
                <div
                  className="w-full mt-3 p-3 rounded-md bg-red-50 border border-red-200 text-xs flex items-center justify-between"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-red-900 font-medium">Permanently delete this project and models?</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 text-sand-700 hover:underline"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={(e) => handleDelete(p._id, e)}
                      className="px-2.5 py-1 font-semibold rounded bg-red-700 text-white hover:bg-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
