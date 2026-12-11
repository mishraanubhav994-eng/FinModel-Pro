import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  History,
  ShieldCheck,
  Search,
  Filter,
  RefreshCw,
  FileSpreadsheet,
  Calculator,
  Layers,
  ArrowRight,
  Eye,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Building2,
  ChevronRight,
  ChevronLeft,
  X
} from 'lucide-react';
import { exportService } from '../services/exportService';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';

export const AuditHistoryPage = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();

  const [logs, setLogs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [project, setProject] = useState(null);
  const [stats, setStats] = useState({
    totalEvents: 0,
    updates: 0,
    recalculations: 0,
    exports: 0,
    approvals: 0,
    creates: 0
  });

  const [filterAction, setFilterAction] = useState('all');
  const [filterProject, setFilterProject] = useState(projectId || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Inspection modal
  const [selectedLog, setSelectedLog] = useState(null);

  // Rollback confirmation modal
  const [rollbackLog, setRollbackLog] = useState(null);
  const [isRollingBack, setIsRollingBack] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [projectId, filterAction, filterProject, page]);

  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (projectId) {
        // Project-specific audit logs
        const [logRes, projRes] = await Promise.all([
          exportService.getProjectAuditLogs(projectId, {
            action: filterAction !== 'all' ? filterAction : undefined,
            page,
            limit: 25
          }),
          projectService.getProjectById(projectId)
        ]);

        if (logRes.success && logRes.data) {
          setLogs(logRes.data.logs || []);
          setPagination(logRes.data.pagination || { totalPages: 1, total: 0 });
        }
        if (projRes.success && projRes.data?.project) {
          setProject(projRes.data.project);
        }
      } else {
        // Global audit logs across all user projects
        const res = await exportService.getGlobalAuditLogs({
          action: filterAction !== 'all' ? filterAction : undefined,
          projectId: filterProject !== 'all' ? filterProject : undefined,
          search: searchQuery || undefined,
          page,
          limit: 25
        });

        if (res.success && res.data) {
          setLogs(res.data.logs || []);
          setProjects(res.data.projects || []);
          setStats(res.data.stats || stats);
          setPagination(res.data.pagination || { totalPages: 1, total: 0 });
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch audit records');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchLogs();
  };

  const handleRollbackConfirm = async () => {
    if (!rollbackLog || !rollbackLog.modelId) return;

    try {
      setIsRollingBack(true);
      const targetProjId = projectId || rollbackLog.projectId?._id || rollbackLog.projectId;
      const modelId = rollbackLog.modelId?._id || rollbackLog.modelId;

      const res = await exportService.revertSnapshot(targetProjId, modelId);
      if (res.success) {
        setSuccessMsg(res.message || 'Successfully reverted model to previous snapshot');
        setRollbackLog(null);
        fetchLogs();
      }
    } catch (err) {
      setError(err.message || 'Failed to revert snapshot');
    } finally {
      setIsRollingBack(false);
    }
  };

  const getActionBadge = (action) => {
    const act = (action || '').toLowerCase();
    switch (act) {
      case 'create':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200">
            Create
          </span>
        );
      case 'update':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
            Update
          </span>
        );
      case 'recalculate':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-800 border border-purple-200">
            Recalculate
          </span>
        );
      case 'approve':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            Approve
          </span>
        );
      case 'export':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-forest-50 text-forest-900 border border-forest-300">
            Export
          </span>
        );
      case 'revert':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-800 border border-rose-200">
            Revert
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sand-100 text-sand-800 border border-sand-300">
            {action}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-sand-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1">
            {projectId ? (
              <>
                <Link to={`/projects/${projectId}`} className="hover:text-forest-900 transition-colors">
                  {project?.projectName || 'Project'}
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-sand-400" />
                <span className="text-forest-900 font-bold">Mandate Audit Trail</span>
              </>
            ) : (
              <span>Institutional Governance</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-forest-950 font-sans flex items-center gap-2.5">
            <History className="h-6 w-6 text-forest-700" />
            <span>{projectId ? `Audit Trail: ${project?.projectName || ''}` : 'Global Engagement Audit Trail'}</span>
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Immutable, formula-level trace of user modifications, model recalculations, and workbook exports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {projectId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/projects/${projectId}/export`)}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
              <span>Export Workbook</span>
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={fetchLogs}
            title="Refresh Audit Trail"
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

      {/* KPI Stats Cards (Global View) */}
      {!projectId && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-4 rounded-lg bg-white border border-sand-300 shadow-xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">Total Events</span>
            <p className="text-xl font-bold font-mono text-forest-950 mt-1">{stats.totalEvents}</p>
          </div>
          <div className="p-4 rounded-lg bg-white border border-sand-300 shadow-xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">Recalculations</span>
            <p className="text-xl font-bold font-mono text-purple-900 mt-1">{stats.recalculations}</p>
          </div>
          <div className="p-4 rounded-lg bg-white border border-sand-300 shadow-xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">Assumptions Edits</span>
            <p className="text-xl font-bold font-mono text-amber-900 mt-1">{stats.updates}</p>
          </div>
          <div className="p-4 rounded-lg bg-white border border-sand-300 shadow-xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">Excel Exports</span>
            <p className="text-xl font-bold font-mono text-forest-900 mt-1">{stats.exports}</p>
          </div>
          <div className="p-4 rounded-lg bg-white border border-sand-300 shadow-xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sand-500">Approvals</span>
            <p className="text-xl font-bold font-mono text-emerald-900 mt-1">{stats.approvals}</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg border border-sand-300 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Action Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-sand-600">Action:</span>
            <select
              value={filterAction}
              onChange={(e) => {
                setFilterAction(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 font-medium text-sand-900 focus:outline-none focus:border-forest-700"
            >
              <option value="all">All Operations</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="recalculate">Recalculate</option>
              <option value="approve">Approve</option>
              <option value="export">Export</option>
              <option value="revert">Revert</option>
            </select>
          </div>

          {/* Project Filter (if global) */}
          {!projectId && projects.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-sand-600">Project:</span>
              <select
                value={filterProject}
                onChange={(e) => {
                  setFilterProject(e.target.value);
                  setPage(1);
                }}
                className="text-xs bg-sand-50 border border-sand-300 rounded px-2.5 py-1.5 font-medium text-sand-900 focus:outline-none focus:border-forest-700 max-w-xs truncate"
              >
                <option value="all">All Projects</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.projectName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Search Input (Global view) */}
        {!projectId && (
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
              <input
                type="text"
                placeholder="Search operation or source..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-sand-50 border border-sand-300 rounded pl-8 pr-3 py-1.5 text-sand-900 focus:outline-none focus:border-forest-700"
              />
            </div>
            <Button variant="secondary" size="xs" type="submit">
              Search
            </Button>
          </form>
        )}
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-lg border border-sand-300 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-sand-500 animate-pulse">
            Loading immutable audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <History className="h-8 w-8 text-sand-400 mx-auto" />
            <p className="text-sm font-semibold text-sand-800">No audit records found</p>
            <p className="text-xs text-sand-500">
              Operations, parameter recalculations, and workbook exports will be recorded here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sand-100/70 border-b border-sand-200 text-sand-700 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Timestamp (UTC)</th>
                  {!projectId && <th className="py-3 px-4">Project Entity</th>}
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Operation Detail</th>
                  <th className="py-3 px-4">Engine Source</th>
                  <th className="py-3 px-4">Executing User</th>
                  <th className="py-3 px-4 text-right">Inspection & Rollback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {logs.map((log) => {
                  const hasValues = log.oldValue || log.newValue;
                  const canRollback = log.modelId && (log.action === 'recalculate' || log.action === 'update');

                  return (
                    <tr key={log._id} className="hover:bg-sand-50/70 transition-colors">
                      {/* Timestamp */}
                      <td className="py-3 px-4 font-mono text-sand-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-sand-400 shrink-0" />
                          <span>
                            {new Date(log.timestamp).toLocaleString([], {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                      </td>

                      {/* Project Link (if global) */}
                      {!projectId && (
                        <td className="py-3 px-4 font-medium text-forest-900 whitespace-nowrap">
                          {log.projectId ? (
                            <Link
                              to={`/projects/${log.projectId._id || log.projectId}`}
                              className="hover:underline flex items-center gap-1"
                            >
                              <Building2 className="h-3 w-3 text-sand-500 shrink-0" />
                              <span className="truncate max-w-[150px]">
                                {log.projectId.projectName || 'Project'}
                              </span>
                            </Link>
                          ) : (
                            '—'
                          )}
                        </td>
                      )}

                      {/* Action */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {getActionBadge(log.action)}
                      </td>

                      {/* Detail */}
                      <td className="py-3 px-4 font-medium text-sand-900 max-w-xs truncate">
                        {log.field || log.newValue || 'Standard Operation'}
                      </td>

                      {/* Source */}
                      <td className="py-3 px-4 font-mono text-[11px] text-sand-600 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-sand-100 border border-sand-200">
                          {log.source || 'user_action'}
                        </span>
                      </td>

                      {/* User */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-sand-800">
                          <User className="h-3 w-3 text-sand-400" />
                          <span>{log.userId?.name || 'Analyst'}</span>
                          <span className="text-[10px] text-sand-500 uppercase">({log.userId?.role || 'user'})</span>
                        </div>
                      </td>

                      {/* Inspection / Rollback Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {hasValues && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => setSelectedLog(log)}
                              title="Inspect change payload diff"
                            >
                              <Eye className="h-3 w-3 mr-1 text-forest-700" />
                              <span>Inspect</span>
                            </Button>
                          )}

                          {canRollback && (
                            <Button
                              variant="outline"
                              size="xs"
                              className="hover:border-rose-400 hover:text-rose-700"
                              onClick={() => setRollbackLog(log)}
                              title="Restore model to this snapshot version"
                            >
                              <RotateCcw className="h-3 w-3 mr-1 text-rose-600" />
                              <span>Rollback</span>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 bg-sand-50 border-t border-sand-200 flex items-center justify-between text-xs text-sand-600">
            <span>
              Showing Page <strong>{page}</strong> of <strong>{pagination.totalPages}</strong> ({pagination.total} records)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5 mr-0.5" />
                <span>Previous</span>
              </Button>
              <Button
                variant="outline"
                size="xs"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, pagination.totalPages))}
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Inspect Diff Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-forest-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-sand-300 shadow-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-sand-200 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sand-500">
                  Audit Inspection Detail
                </span>
                <h3 className="text-base font-bold text-forest-950">
                  {selectedLog.field || 'Operation Payload'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-sand-400 hover:text-sand-700 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-semibold text-sand-500 block mb-1">Executing Analyst</span>
                  <p className="font-medium text-sand-900">{selectedLog.userId?.name || 'Analyst'} ({selectedLog.userId?.email || 'N/A'})</p>
                </div>
                <div>
                  <span className="font-semibold text-sand-500 block mb-1">Execution Engine</span>
                  <p className="font-mono text-sand-900">{selectedLog.source}</p>
                </div>
              </div>

              {/* Side-by-Side Diff */}
              <div className="space-y-2 pt-2">
                <span className="font-semibold text-sand-700 uppercase tracking-wider text-[11px] block">
                  Payload State Comparison
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Previous State */}
                  <div className="p-3 rounded-lg bg-rose-50/60 border border-rose-200 space-y-1">
                    <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">
                      Previous Value / State
                    </span>
                    <pre className="font-mono text-[11px] text-rose-950 whitespace-pre-wrap break-all overflow-y-auto max-h-48">
                      {typeof selectedLog.oldValue === 'object'
                        ? JSON.stringify(selectedLog.oldValue, null, 2)
                        : selectedLog.oldValue || 'None recorded'}
                    </pre>
                  </div>

                  {/* New State */}
                  <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                      Committed Value / State
                    </span>
                    <pre className="font-mono text-[11px] text-emerald-950 whitespace-pre-wrap break-all overflow-y-auto max-h-48">
                      {typeof selectedLog.newValue === 'object'
                        ? JSON.stringify(selectedLog.newValue, null, 2)
                        : selectedLog.newValue || 'None recorded'}
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-sand-200 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setSelectedLog(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Snapshot Rollback Modal */}
      {rollbackLog && (
        <div className="fixed inset-0 z-50 bg-forest-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-sand-300 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-700">
              <RotateCcw className="h-6 w-6 shrink-0" />
              <h3 className="text-base font-bold text-forest-950">
                Confirm Model Snapshot Rollback
              </h3>
            </div>

            <p className="text-xs text-sand-700 leading-relaxed">
              Are you sure you want to revert active model projection assumptions to the state recorded at{' '}
              <strong className="text-forest-950">
                {new Date(rollbackLog.timestamp).toLocaleString()}
              </strong>?
            </p>

            <div className="p-3 rounded-lg bg-sand-100 border border-sand-200 text-[11px] text-sand-700 font-mono">
              Action: {rollbackLog.field || rollbackLog.action}
            </div>

            <p className="text-[11px] text-sand-500 italic">
              A new model version will be generated with the restored parameter state. An immutable revert event will be logged.
            </p>

            <div className="pt-3 border-t border-sand-200 flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setRollbackLog(null)}
                disabled={isRollingBack}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleRollbackConfirm}
                disabled={isRollingBack}
              >
                {isRollingBack ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin mr-1" />
                    <span>Restoring Snapshot...</span>
                  </>
                ) : (
                  <span>Confirm Rollback</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
