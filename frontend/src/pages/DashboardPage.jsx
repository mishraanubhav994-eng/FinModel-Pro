import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Building2,
  Calculator,
  Activity,
  PlusCircle,
  Upload,
  ArrowUpRight,
  TrendingUp,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { dashboardService } from '../services/dashboardService';
import { MetricCard } from '../components/common/MetricCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await dashboardService.getSummary();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error loading dashboard summary:', err);
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const chartColors = ['#AEA18E', '#78B2A0', '#52947F', '#26493E', '#13251F'];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-sand-200 rounded animate-pulse" />
          <div className="h-9 w-32 bg-sand-200 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white border border-sand-300 rounded-lg p-5 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-white border border-sand-300 rounded-lg p-6 animate-pulse" />
          <div className="h-72 bg-white border border-sand-300 rounded-lg p-6 animate-pulse" />
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalProjects: 0,
    totalCompanies: 0,
    totalModels: 0,
    totalActivities: 0
  };

  const statusBreakdown = data?.statusBreakdown || [];
  const recentProjects = data?.recentProjects || [];
  const recentActivities = data?.recentActivities || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-sand-300/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
            Executive Financial Dashboard
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Real-time pipeline of investment banking valuation models and historical statement audits.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/companies')}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Add Company</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/projects/new')}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>New Project</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchDashboardData}
            className="text-forest-800 font-semibold underline hover:text-forest-950"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Projects"
          value={kpis.totalProjects}
          icon={FolderKanban}
          description="Active corporate modeling mandates"
        />
        <MetricCard
          title="Covered Companies"
          value={kpis.totalCompanies}
          icon={Building2}
          description="Institutional client portfolios"
        />
        <MetricCard
          title="Generated Models"
          value={kpis.totalModels}
          icon={Calculator}
          description="Three-statement & DCF valuations"
        />
        <MetricCard
          title="Audit Trail Logs"
          value={kpis.totalActivities}
          icon={Activity}
          description="Traceable assumption revisions"
        />
      </div>

      {/* Main Grid: Status Breakdown Chart & Quick Action Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Pipeline Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 border-b border-sand-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-forest-950">Model Status Distribution</h3>
              <p className="text-xs text-sand-500">Breakdown of mandates across the modeling lifecycle</p>
            </div>
            <span className="text-[11px] font-mono text-sand-500 bg-sand-100 px-2 py-0.5 rounded border border-sand-200">
              Pipeline Live
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="status"
                  tick={{ fill: '#6E6353', fontSize: 11 }}
                  axisLine={{ stroke: '#DCD5C7' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#6E6353', fontSize: 11 }}
                  axisLine={{ stroke: '#DCD5C7' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#13251F',
                    border: '1px solid #26493E',
                    borderRadius: '6px',
                    color: '#FBF9F6',
                    fontSize: '12px'
                  }}
                  itemStyle={{ color: '#AEA18E' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {statusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-forest-950 border-b border-sand-200 pb-3">
              Modeling Action Hub
            </h3>
            <p className="text-xs text-sand-500 mt-2 mb-4 leading-relaxed">
              Initiate financial statements intake or execute institutional valuation algorithms.
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => navigate('/projects/new')}
                className="w-full flex items-center justify-between p-3 rounded-md border border-sand-300 hover:border-forest-700 hover:bg-forest-50/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-md bg-forest-100 text-forest-900 flex items-center justify-center">
                    <PlusCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-sand-900 group-hover:text-forest-950">
                      Create New Project
                    </p>
                    <p className="text-[11px] text-sand-500">Configure client mandate & years</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-sand-400 group-hover:text-forest-700" />
              </button>

              <button
                onClick={() => navigate('/companies')}
                className="w-full flex items-center justify-between p-3 rounded-md border border-sand-300 hover:border-forest-700 hover:bg-forest-50/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-md bg-forest-100 text-forest-900 flex items-center justify-center">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-sand-900 group-hover:text-forest-950">
                      Manage Companies
                    </p>
                    <p className="text-[11px] text-sand-500">Target company profiles & currency</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-sand-400 group-hover:text-forest-700" />
              </button>

              <button
                onClick={() => navigate('/projects')}
                className="w-full flex items-center justify-between p-3 rounded-md border border-sand-300 hover:border-forest-700 hover:bg-forest-50/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-md bg-forest-100 text-forest-900 flex items-center justify-center">
                    <Upload className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-sand-900 group-hover:text-forest-950">
                      Import Historical Data
                    </p>
                    <p className="text-[11px] text-sand-500">Upload P&L, BS, & CF workbooks</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-sand-400 group-hover:text-forest-700" />
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-sand-200 text-[11px] text-sand-500 flex items-center gap-1.5">
            <FileCheck2 className="h-3.5 w-3.5 text-forest-700" />
            <span>Standardized GAAP / IFRS classification enabled</span>
          </div>
        </div>
      </div>

      {/* Lower Row: Recent Projects & Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects Table */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 border-b border-sand-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-forest-950">Recent Projects</h3>
              <p className="text-xs text-sand-500">Mandates updated recently by your team</p>
            </div>
            <button
              onClick={() => navigate('/projects')}
              className="text-xs text-forest-800 hover:text-forest-950 font-semibold hover:underline"
            >
              View all projects
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="py-12 text-center">
              <FolderKanban className="h-10 w-10 text-sand-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-sand-800">No active projects found</p>
              <p className="text-xs text-sand-500 mt-1 max-w-sm mx-auto">
                Get started by creating your first corporate modeling project.
              </p>
              <Button
                variant="primary"
                size="sm"
                className="mt-4"
                onClick={() => navigate('/projects/new')}
              >
                Create Project
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-sand-200 text-sand-600 font-semibold uppercase tracking-wider">
                    <th className="pb-2.5">Project Name</th>
                    <th className="pb-2.5">Company</th>
                    <th className="pb-2.5">Forecast</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200">
                  {recentProjects.map((p) => (
                    <tr key={p._id} className="hover:bg-sand-50/80 transition-colors">
                      <td className="py-3 font-semibold text-sand-900">{p.projectName}</td>
                      <td className="py-3 text-sand-600">{p.companyId?.name || '—'}</td>
                      <td className="py-3 font-mono text-sand-700">{p.forecastYears} Years</td>
                      <td className="py-3">
                        <Badge status={p.status}>{p.status.replace('_', ' ')}</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => navigate(`/projects/${p._id}`)}
                          className="text-forest-700 hover:text-forest-950 font-semibold hover:underline"
                        >
                          Open Workspace &rarr;
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Audit Activity Stream */}
        <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 border-b border-sand-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-forest-950">Audit Activity Stream</h3>
              <p className="text-xs text-sand-500">Immutable ledger of calculations & edits</p>
            </div>
            <button
              onClick={() => navigate('/audit')}
              className="text-xs text-forest-800 hover:text-forest-950 font-semibold hover:underline"
            >
              All logs
            </button>
          </div>

          {recentActivities.length === 0 ? (
            <div className="py-10 text-center">
              <Activity className="h-8 w-8 text-sand-400 mx-auto mb-2" />
              <p className="text-xs font-medium text-sand-700">No audit events recorded yet</p>
              <p className="text-[11px] text-sand-500 mt-0.5">
                Every financial modification will be stamped here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivities.map((log) => (
                <div key={log._id} className="flex items-start gap-2.5 pb-2 border-b border-sand-100 last:border-none">
                  <div className="h-2 w-2 rounded-full bg-forest-600 mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-sand-900 capitalize">
                      {log.action}: {log.field || 'Financial Model'}
                    </p>
                    <p className="text-[10px] text-sand-500">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {log.source}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
