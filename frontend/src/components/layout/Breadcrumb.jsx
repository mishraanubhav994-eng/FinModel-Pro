import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeNames = {
  '': 'Home',
  'dashboard': 'Dashboard',
  'projects': 'My Projects',
  'models': 'Financial Models',
  'companies': 'Companies',
  'templates': 'Templates',
  'audit': 'Audit History',
  'settings': 'Settings',
  'new': 'Create Project',
  'upload': 'Financial Import',
  'financials': 'Historical Statements',
  'three-statement': 'Three-Statement Model',
  'dcf': 'DCF Valuation',
  'lbo': 'LBO Valuation',
  'export': 'Excel Export'
};

export const Breadcrumb = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(Boolean);

  return (
    <nav className="flex items-center text-xs font-medium text-sand-600 select-none">
      <Link to="/dashboard" className="flex items-center gap-1 hover:text-forest-900 transition-colors">
        <Home className="h-3.5 w-3.5 text-sand-500" />
        <span>FinModel Pro</span>
      </Link>

      {pathnames.map((segment, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const displayName = routeNames[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);

        return (
          <React.Fragment key={routeTo}>
            <ChevronRight className="h-3 w-3 mx-1.5 text-sand-400" />
            {isLast ? (
              <span className="text-sand-900 font-semibold">{displayName}</span>
            ) : (
              <Link to={routeTo} className="hover:text-forest-900 transition-colors">
                {displayName}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
