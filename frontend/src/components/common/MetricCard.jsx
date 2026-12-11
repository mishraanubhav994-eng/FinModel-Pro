import React from 'react';

export const MetricCard = ({ title, value, change, icon: Icon, description }) => {
  return (
    <div className="bg-white rounded-lg border border-sand-300 p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-sand-600">
          {title}
        </span>
        {Icon && (
          <div className="h-8 w-8 rounded-md bg-forest-50 border border-forest-200/60 flex items-center justify-center text-forest-800">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold font-sans text-forest-950 tracking-tight">
          {value}
        </span>
        {change && (
          <span className="text-xs font-semibold text-forest-700 font-mono">
            {change}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-1 text-xs text-sand-600 leading-tight">
          {description}
        </p>
      )}
    </div>
  );
};
