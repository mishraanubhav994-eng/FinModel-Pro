import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Calculator,
  Building2,
  FileSpreadsheet,
  History,
  Settings,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navigationItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'My Projects', path: '/projects', icon: FolderKanban },
  { name: 'Financial Models', path: '/models', icon: Calculator },
  { name: 'Companies', path: '/companies', icon: Building2 },
  { name: 'Templates', path: '/templates', icon: FileSpreadsheet },
  { name: 'Audit History', path: '/audit', icon: History },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export const Sidebar = () => {
  const { user } = useAuth();

  return (
    <aside className="w-64 bg-forest-950 border-r border-forest-900 flex flex-col shrink-0 select-none text-sand-200">
      {/* Brand Header */}
      <Link to="/dashboard" className="h-16 px-6 flex items-center gap-3 border-b border-forest-900/80 bg-forest-950 hover:bg-forest-900/50 transition-colors">
        <div className="h-9 w-9 rounded-md bg-forest-800 border border-sand-400/20 flex items-center justify-center text-sand-300 shadow-sm">
          <TrendingUp className="h-5 w-5 text-sand-300" />
        </div>
        <div>
          <span className="font-semibold text-sand-100 text-base tracking-tight font-sans block leading-tight">
            FinModel <span className="text-sand-400 font-light">Pro</span>
          </span>
          <span className="text-[10px] text-sand-400 tracking-wider uppercase font-medium">
            Investment Banking SaaS
          </span>
        </div>
      </Link>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold text-sand-500 uppercase tracking-wider">
          Workspace
        </div>
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-forest-800 text-sand-50 font-semibold shadow-inner border border-sand-400/20'
                    : 'text-sand-300 hover:bg-forest-900 hover:text-sand-100'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-sand-400" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Institutional Security Badge */}
      <div className="p-3 mx-3 mb-4 rounded-lg bg-forest-900/60 border border-forest-800/80">
        <div className="flex items-center gap-2 text-sand-300 text-xs font-medium">
          <ShieldCheck className="h-4 w-4 text-forest-400" />
          <span>Fidelity Engine Active</span>
        </div>
        <p className="text-[11px] text-sand-400 mt-1 leading-relaxed">
          Arbitrary-scale decimal arithmetic enabled.
        </p>
      </div>

      {/* User Quick Info */}
      <div className="p-4 border-t border-forest-900/80 bg-forest-950 flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-forest-800 border border-sand-400/30 flex items-center justify-center text-xs font-semibold text-sand-200 uppercase">
          {user?.name ? user.name.slice(0, 2) : 'AN'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-sand-100 truncate">{user?.name || 'Analyst'}</p>
          <p className="text-[10px] text-sand-400 capitalize truncate">{user?.role || 'Investment Banking'}</p>
        </div>
      </div>
    </aside>
  );
};
