import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
  Building2,
  TrendingUp,
  Percent,
  Sliders,
  ArrowRight,
  Sparkles,
  X,
  Layers,
  Scale,
  Calculator,
  ShieldCheck
} from 'lucide-react';
import { templateService } from '../services/templateService';
import { companyService } from '../services/companyService';
import { Button } from '../components/common/Button';

export const TemplatesPage = () => {
  const navigate = useNavigate();

  const [templates, setTemplates] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [projectName, setProjectName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [tmplRes, compRes] = await Promise.all([
        templateService.getTemplates(),
        companyService.getCompanies()
      ]);

      if (tmplRes.success && tmplRes.data?.templates) {
        setTemplates(tmplRes.data.templates);
      }
      if (compRes.success && compRes.data?.companies) {
        setCompanies(compRes.data.companies);
        if (compRes.data.companies.length > 0) {
          setSelectedCompanyId(compRes.data.companies[0]._id);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load templates');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (template) => {
    setSelectedTemplate(template);
    const firstComp = companies[0]?.name || 'Target Entity';
    setProjectName(`${firstComp} — ${template.name}`);
    setIsModalOpen(true);
  };

  const handleApplyTemplate = async (e) => {
    e.preventDefault();
    if (!selectedTemplate || !selectedCompanyId) return;

    try {
      setIsSubmitting(true);
      setError(null);

      const res = await templateService.createProjectFromTemplate({
        templateId: selectedTemplate.id,
        projectName,
        companyId: selectedCompanyId
      });

      if (res.success && res.data?.project) {
        navigate(`/projects/${res.data.project._id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to create project from template');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-sand-200 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1 block">
            Institutional Modeling Standards
          </span>
          <h1 className="text-2xl font-bold text-forest-950 font-sans flex items-center gap-2.5">
            <FileSpreadsheet className="h-6 w-6 text-forest-700" />
            <span>Financial Model Templates & Industry Blueprints</span>
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Pre-calibrated operational drivers, working capital cycles, and valuation benchmarks by sector.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/companies')}>
            <Building2 className="h-3.5 w-3.5 mr-1" />
            <span>Manage Target Companies</span>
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

      {/* Template Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((tmpl) => (
          <div
            key={tmpl.id}
            className="bg-white rounded-lg border border-sand-300 p-6 shadow-xs hover:border-forest-600 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between border-b border-sand-100 pb-2.5 mb-3">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-sand-500">
                  {tmpl.category}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-forest-50 text-forest-900 border border-forest-300">
                  {tmpl.badge}
                </span>
              </div>

              <h3 className="text-base font-bold text-forest-950 font-sans">
                {tmpl.name}
              </h3>

              <p className="text-xs text-sand-600 mt-2 leading-relaxed">
                {tmpl.description}
              </p>

              {/* Pre-calibrated Drivers Summary */}
              <div className="mt-4 pt-3 border-t border-sand-100 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-sand-700">
                  <span>Revenue Growth:</span>
                  <strong className="text-forest-950">{(tmpl.drivers.revenueGrowthRate * 100).toFixed(0)}% p.a.</strong>
                </div>
                <div className="flex justify-between text-sand-700">
                  <span>Gross Margin:</span>
                  <strong className="text-forest-950">{((1 - tmpl.drivers.cogsPercent) * 100).toFixed(0)}%</strong>
                </div>
                <div className="flex justify-between text-sand-700">
                  <span>CapEx (% Rev):</span>
                  <strong className="text-forest-950">{(tmpl.drivers.capexPercentOfRevenue * 100).toFixed(0)}%</strong>
                </div>
                <div className="flex justify-between text-sand-700">
                  <span>Target WACC:</span>
                  <strong className="text-forest-950">{(tmpl.drivers.wacc * 100).toFixed(1)}%</strong>
                </div>
                <div className="flex justify-between text-sand-700">
                  <span>Exit Multiple:</span>
                  <strong className="text-forest-950">{tmpl.drivers.exitMultiple}x EV/EBITDA</strong>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-sand-200">
              <Button
                variant="primary"
                size="sm"
                className="w-full justify-between"
                onClick={() => handleOpenModal(tmpl)}
              >
                <span>Instantiate Blueprint</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Instantiate Template Modal */}
      {isModalOpen && selectedTemplate && (
        <div className="fixed inset-0 z-50 bg-forest-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-sand-300 shadow-2xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-sand-200 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sand-500 font-semibold">
                  New Mandate from Blueprint
                </span>
                <h3 className="text-base font-bold text-forest-950">
                  {selectedTemplate.name}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-sand-400 hover:text-sand-700 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApplyTemplate} className="space-y-4">
              {companies.length === 0 ? (
                <div className="p-4 rounded-lg bg-sand-100 border border-sand-300 text-xs text-sand-800 text-center">
                  <p>You need at least one target company to create a project.</p>
                  <Button
                    variant="primary"
                    size="xs"
                    className="mt-2"
                    onClick={() => navigate('/companies')}
                  >
                    Add Company First
                  </Button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                      Select Target Entity
                    </label>
                    <select
                      value={selectedCompanyId}
                      onChange={(e) => {
                        setSelectedCompanyId(e.target.value);
                        const c = companies.find((co) => co._id === e.target.value);
                        if (c) {
                          setProjectName(`${c.name} — ${selectedTemplate.name}`);
                        }
                      }}
                      className="w-full text-xs bg-sand-50 border border-sand-300 rounded px-3 py-2 text-sand-900 focus:outline-none focus:border-forest-700"
                    >
                      {companies.map((co) => (
                        <option key={co._id} value={co._id}>
                          {co.name} ({co.industry})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                      Project Mandate Title
                    </label>
                    <input
                      type="text"
                      required
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="w-full text-xs bg-sand-50 border border-sand-300 rounded px-3 py-2 text-sand-900 focus:outline-none focus:border-forest-700 font-medium"
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-forest-50 border border-forest-200 text-[11px] text-forest-900 flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-forest-700 shrink-0 mt-0.5" />
                    <span>
                      This blueprint will initialize pre-configured Three-Statement and DCF operational parameters
                      with Arbitrary-Scale Decimal.js precision enabled.
                    </span>
                  </div>

                  <div className="pt-3 border-t border-sand-200 flex items-center justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Creating Mandate...' : 'Create Mandate from Blueprint'}
                    </Button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
