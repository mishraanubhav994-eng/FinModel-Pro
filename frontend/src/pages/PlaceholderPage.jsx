import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, ShieldCheck, Construction } from 'lucide-react';
import { Button } from '../components/common/Button';

const phaseMap = {
  '/projects': { title: 'My Projects', phase: 'Phase 2', desc: 'Create, edit, duplicate, and manage institutional corporate valuation projects.' },
  '/projects/new': { title: 'Create Project', phase: 'Phase 2', desc: 'Configure company entity, historical financial periods, and forecast duration.' },
  '/models': { title: 'Financial Models', phase: 'Phase 4 & 5', desc: 'Three-statement model generator and DCF valuation engine.' },
  '/companies': { title: 'Companies Directory', phase: 'Phase 2', desc: 'Manage boutique IB client companies, industry classifications, and fiscal year ends.' },
  '/templates': { title: 'Institutional Templates', phase: 'Phase 6 & 8', desc: 'Pre-configured financial models, LBO schedules, and DCF templates.' },
  '/audit': { title: 'Audit History & Version Control', phase: 'Phase 6', desc: 'Full immutable ledger of assumption modifications, formula audits, and snapshot rollbacks.' },
  '/settings': { title: 'Firm & User Settings', phase: 'Phase 1 & 2', desc: 'Security credentials, API access tokens, and organizational profile.' }
};

export const PlaceholderPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const info = phaseMap[location.pathname] || {
    title: 'Workspace Module',
    phase: 'Upcoming Phase',
    desc: 'This module is scheduled in the incremental development roadmap.'
  };

  return (
    <div className="bg-white rounded-lg border border-sand-300 p-8 shadow-xs max-w-3xl mx-auto my-8 text-center">
      <div className="h-12 w-12 rounded-xl bg-forest-900 text-sand-200 mx-auto flex items-center justify-center mb-4 border border-sand-300">
        <Construction className="h-6 w-6 text-sand-300" />
      </div>

      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest-100 text-forest-900 border border-forest-300 text-xs font-semibold uppercase tracking-wider mb-3">
        <Clock className="h-3.5 w-3.5" />
        {info.phase} Target
      </span>

      <h2 className="text-xl font-bold text-forest-950 font-sans">{info.title}</h2>
      <p className="text-xs text-sand-600 mt-2 max-w-md mx-auto leading-relaxed">
        {info.desc}
      </p>

      <div className="mt-6 pt-6 border-t border-sand-200 flex items-center justify-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Button>
        <Button variant="primary" size="sm" onClick={() => navigate('/dashboard')}>
          <span>Return to Dashboard</span>
        </Button>
      </div>

      <div className="mt-8 text-[11px] text-sand-400 flex items-center justify-center gap-1.5">
        <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
        <span>FinModel Pro Modular Architecture — Built Incrementally</span>
      </div>
    </div>
  );
};
