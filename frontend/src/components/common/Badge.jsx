import React from 'react';

export const Badge = ({ children, status = 'default', className = '' }) => {
  const styles = {
    default: 'bg-sand-200 text-sand-800 border-sand-300',
    draft: 'bg-sand-200 text-sand-700 border-sand-300',
    data_uploaded: 'bg-amber-100 text-amber-900 border-amber-300',
    under_review: 'bg-blue-100 text-blue-900 border-blue-300',
    model_generated: 'bg-forest-100 text-forest-900 border-forest-300',
    completed: 'bg-forest-200 text-forest-950 border-forest-400 font-semibold'
  };

  const statusStyle = styles[status] || styles.default;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border capitalize ${statusStyle} ${className}`}>
      {children}
    </span>
  );
};
