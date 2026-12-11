import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Plus,
  Search,
  Globe,
  Calendar,
  FolderKanban,
  Edit2,
  Trash2,
  AlertCircle,
  Briefcase
} from 'lucide-react';
import { companyService } from '../services/companyService';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

export const CompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    currency: 'USD',
    country: 'United States',
    fiscalYearEnd: '12-31',
    description: ''
  });

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await companyService.getCompanies({ search });
      if (res.success && res.data) {
        setCompanies(res.data.companies);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch companies');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCompanies();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleOpenCreateModal = () => {
    setEditingCompany(null);
    setFormData({
      name: '',
      industry: '',
      currency: 'USD',
      country: 'United States',
      fiscalYearEnd: '12-31',
      description: ''
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (comp) => {
    setEditingCompany(comp);
    setFormData({
      name: comp.name,
      industry: comp.industry,
      currency: comp.currency,
      country: comp.country,
      fiscalYearEnd: comp.fiscalYearEnd,
      description: comp.description || ''
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (editingCompany) {
        await companyService.updateCompany(editingCompany._id, formData);
      } else {
        await companyService.createCompany(formData);
      }
      setIsModalOpen(false);
      fetchCompanies();
    } catch (err) {
      setError(err.message || 'Failed to save company profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await companyService.deleteCompany(id);
      setDeleteConfirmId(null);
      fetchCompanies();
    } catch (err) {
      setError(err.message || 'Failed to delete company');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-sand-300/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950 font-sans">
            Companies Directory
          </h1>
          <p className="text-xs text-sand-600 mt-1">
            Manage corporate client entities, accounting periods, reporting currencies, and industry classifications.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={handleOpenCreateModal}>
          <Plus className="h-3.5 w-3.5" />
          <span>Add Company</span>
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

      {/* Filter and Search Bar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3.5 rounded-lg border border-sand-300 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-sand-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company name, industry, or jurisdiction..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-md border border-sand-300 bg-sand-50/50 text-sand-900 placeholder-sand-400 focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
          />
        </div>

        <span className="text-xs text-sand-500 font-mono">
          {companies.length} {companies.length === 1 ? 'entity' : 'entities'} registered
        </span>
      </div>

      {/* Companies Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-white border border-sand-300 rounded-lg p-5 animate-pulse" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="bg-white rounded-lg border border-sand-300 p-12 text-center">
          <Building2 className="h-10 w-10 text-sand-400 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-sand-900">No corporate entities found</h3>
          <p className="text-xs text-sand-500 mt-1 max-w-sm mx-auto">
            {search ? 'Try adjusting your search criteria.' : 'Create your first corporate client entity to begin generating financial models.'}
          </p>
          {!search && (
            <Button variant="primary" size="sm" className="mt-4" onClick={handleOpenCreateModal}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Company Profile</span>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((comp) => (
            <div
              key={comp._id}
              className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs flex flex-col justify-between hover:border-forest-700/60 transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-forest-950 font-sans truncate group-hover:text-forest-800">
                      {comp.name}
                    </h3>
                    <p className="text-xs text-sand-600 flex items-center gap-1.5 mt-0.5">
                      <Briefcase className="h-3 w-3 text-forest-700 shrink-0" />
                      <span className="truncate">{comp.industry}</span>
                    </p>
                  </div>

                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-sand-100 text-forest-900 border border-sand-300/80 shrink-0">
                    {comp.currency}
                  </span>
                </div>

                {comp.description && (
                  <p className="text-xs text-sand-600 mt-3 line-clamp-2 leading-relaxed">
                    {comp.description}
                  </p>
                )}

                <div className="mt-4 pt-3 border-t border-sand-200 grid grid-cols-2 gap-2 text-[11px] text-sand-600">
                  <div className="flex items-center gap-1.5 truncate">
                    <Globe className="h-3.5 w-3.5 text-sand-400 shrink-0" />
                    <span className="truncate">{comp.country}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-sand-400 shrink-0" />
                    <span>FYE: {comp.fiscalYearEnd}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-5 pt-3 border-t border-sand-200 flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-sand-500 font-mono">
                  <FolderKanban className="h-3.5 w-3.5 text-forest-700" />
                  <span>{comp.projectCount} {comp.projectCount === 1 ? 'Model' : 'Models'}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => navigate(`/projects/new?companyId=${comp._id}`)}
                    className="px-2.5 py-1 rounded text-xs font-semibold text-forest-800 bg-forest-50 hover:bg-forest-100 border border-forest-300/60 transition-colors"
                  >
                    + New Project
                  </button>
                  <button
                    onClick={() => handleOpenEditModal(comp)}
                    className="p-1.5 rounded text-sand-500 hover:text-sand-900 hover:bg-sand-100 transition-colors"
                    title="Edit Company"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(comp._id)}
                    className="p-1.5 rounded text-sand-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                    title="Delete Company"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Inline Delete Confirmation */}
              {deleteConfirmId === comp._id && (
                <div className="mt-3 p-3 rounded-md bg-red-50 border border-red-200 animate-in fade-in">
                  <p className="text-xs text-red-900 font-medium">Delete this company profile?</p>
                  <div className="mt-2 flex items-center justify-end gap-2">
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 text-xs text-sand-700 hover:underline"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDelete(comp._id)}
                      className="px-2.5 py-1 text-xs font-semibold rounded bg-red-700 text-white hover:bg-red-800"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Company Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCompany ? 'Edit Company Profile' : 'Add Corporate Entity'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
              Company Legal Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Apex Global Logistics Inc."
              className="fin-input mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Industry Sector *
              </label>
              <input
                type="text"
                required
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                placeholder="e.g. Healthcare, Software, Industrials"
                className="fin-input mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Reporting Currency *
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="fin-input mt-1 uppercase"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD ($)</option>
                <option value="AUD">AUD ($)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="CHF">CHF (Fr)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Jurisdiction / Country
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                placeholder="e.g. United States"
                className="fin-input mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Fiscal Year End (MM-DD)
              </label>
              <input
                type="text"
                value={formData.fiscalYearEnd}
                onChange={(e) => setFormData({ ...formData, fiscalYearEnd: e.target.value })}
                placeholder="12-31"
                className="fin-input mt-1 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
              Company Overview / Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of business model, key operations, or investment thesis..."
              className="fin-input mt-1 resize-none"
            />
          </div>

          <div className="pt-4 border-t border-sand-200 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
            >
              {editingCompany ? 'Update Company' : 'Save Company Profile'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
