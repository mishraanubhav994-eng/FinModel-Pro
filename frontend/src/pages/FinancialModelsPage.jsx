import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calculator,
  Layers,
  Scale,
  FileSpreadsheet,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Search,
  Filter,
  RefreshCw,
  FolderKanban,
  ChevronRight,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { modelDirectoryService } from '../services/modelDirectoryService';
import { Button } from '../components/common/Button';

export const FinancialModelsPage = () => {
  const navigate = useNavigate();
  const [models, setModels] = useState([]);
  const [stats, setStats] = useState({ total: 0, threeStatement: 0, dcf: 0, lbo: 0 });
  const [filterType, setFilterType] = useState('all');
  const [filterScenario, setFilterScenario] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchModels();
  }, [filterType, filterScenario, page]);

  const fetchModels = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await modelDirectoryService.getGlobalModels({
        modelType: filterType !== 'all' ? filterType : undefined,
        scenario: filterScenario !== 'all' ? filterScenario : undefined,
        page,
        limit: 20
      });

      if (res.success && res.data) {
        setModels(res.data.models || []);
        setStats(res.data.stats || stats);
        setPagination(res.data.pagination || { totalPages: 1, total: 0 });
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch financial models repository');
    } finally {
      setIsLoading(false);
    }
  };

  const getModelTypeIcon = (type) => {
    switch (type) {
      case 'three-statement':
        return <Layers className="h-4 w-4 text-forest-700" />;
      case 'dcf':
        return <Calculator className="h-4 w-4 text-emerald-700" />;
      case 'lbo':
        return <Scale className="h-4 w-4 text-purple-700" />;
      default:
        return <Calculator className="h-4 w-4 text-sand-600" />;
    }
  };

  const getModelTypeBadge = (type) => {
    switch (type) {
      case 'three-statement':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-forest-50 text-forest-900 border border-forest-300">
            Three-Statement
          </span>
        );
      case 'dcf':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-900 border border-emerald-300">
            DCF Valuation
          </span>
        );
      case 'lbo':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-900 border border-purple-300">
            LBO Buyout
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sand-100 text-sand-800">
            {type}
          </span>
        );
    }
  };

  const getModelNavigationUrl = (model) => {
    const projId = model.projectId?._id || model.projectId;
    switch (model.modelType) {
      case 'three-statement':
        return `/projects/${projId}/three-statement`;
      case 'dcf':
        return `/projects/${projId}/dcf`;
      case 'lbo':
        return `/projects/${projId}/lbo`;
      default:
        return `/projects/${projId}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-sand-200 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1 block">
            Portfolio Model Repository
          </span>
          <h1 className="text-2xl font-bold text-forest-950 font-sans flex items-center gap-2.5">
            <Calculator className="h-6 w-6 text-forest-700" />
            <span>Financial Models Hub</span>
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Central repository of all generated Three-Statement models, DCF valuations, and LBO buyout screens.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/projects/new')}
          >
            <FolderKanban className="h-3.5 w-3.5 mr-1" />
            <span>New Mandate</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={fetchModels}
            title="Refresh Models"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            Total Models
          </span>
          <p className="text-2xl font-bold font-mono text-forest-950 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            Three-Statement Models
          </span>
          <p className="text-2xl font-bold font-mono text-forest-900 mt-1">{stats.threeStatement}</p>
        </div>
        <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            DCF Valuations
          </span>
          <p className="text-2xl font-bold font-mono text-emerald-800 mt-1">{stats.dcf}</p>
        </div>
        <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            LBO Buyout Models
          </span>
          <p className="text-2xl font-bold font-mono text-purple-900 mt-1">{stats.lbo}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-sand-600">Model Type:</span>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 font-medium text-sand-900 focus:outline-none focus:border-forest-700"
            >
              <option value="all">All Models</option>
              <option value="three-statement">Three-Statement</option>
              <option value="dcf">DCF Valuation</option>
              <option value="lbo">LBO Buyout</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-sand-600">Scenario:</span>
            <select
              value={filterScenario}
              onChange={(e) => {
                setFilterScenario(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 font-medium text-sand-900 focus:outline-none focus:border-forest-700"
            >
              <option value="all">All Scenarios</option>
              <option value="base">Base Case</option>
              <option value="bull">Bull Case</option>
              <option value="bear">Bear Case</option>
            </select>
          </div>
        </div>

        <span className="text-xs font-mono text-sand-500">
          Showing {models.length} model snapshots
        </span>
      </div>

      {/* Models Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          <div className="h-48 bg-white border border-sand-300 rounded-lg" />
          <div className="h-48 bg-white border border-sand-300 rounded-lg" />
          <div className="h-48 bg-white border border-sand-300 rounded-lg" />
        </div>
      ) : models.length === 0 ? (
        <div className="bg-white rounded-lg border border-sand-300 p-12 text-center space-y-3">
          <Calculator className="h-10 w-10 text-sand-400 mx-auto" />
          <h3 className="text-sm font-bold text-sand-900">No Models Found</h3>
          <p className="text-xs text-sand-500 max-w-sm mx-auto">
            Execute a Three-Statement model, DCF valuation, or LBO buyout screen in any active project to register it here.
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate('/projects')}>
            Browse Projects
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {models.map((model) => {
            const project = model.projectId || {};
            const company = project.companyId || {};

            return (
              <div
                key={model._id}
                className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs hover:border-forest-600 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-sand-100 pb-2.5 mb-3">
                    <div className="flex items-center gap-1.5">
                      {getModelTypeIcon(model.modelType)}
                      {getModelTypeBadge(model.modelType)}
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sand-100 text-forest-950 border border-sand-200">
                      v{model.version}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-forest-950 line-clamp-1">
                    {project.projectName || 'Valuation Mandate'}
                  </h3>

                  <div className="mt-2 space-y-1 text-xs text-sand-600">
                    <div className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-sand-400" />
                      <span className="font-medium text-sand-800">{company.name || 'Target Entity'}</span>
                      <span className="text-sand-400">({company.industry || 'Corporate'})</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 text-[11px]">
                      <span>Scenario: <strong className="text-forest-900 uppercase font-semibold">{model.scenario}</strong></span>
                      <span>Currency: <strong className="font-mono text-sand-800">{project.baseCurrency || 'USD'}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-sand-200 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[11px] text-emerald-800 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Audit Valid</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => navigate(getModelNavigationUrl(model))}
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </Button>

                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => navigate(`/projects/${project._id}/export`)}
                      title="Download Excel Workbook"
                    >
                      <FileSpreadsheet className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
