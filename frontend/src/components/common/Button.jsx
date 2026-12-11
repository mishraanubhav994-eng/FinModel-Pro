import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary: 'bg-forest-900 text-sand-50 hover:bg-forest-800 border border-forest-950 focus:ring-forest-700 shadow-xs',
    secondary: 'bg-sand-100 text-sand-900 hover:bg-sand-200 border border-sand-300 focus:ring-forest-600',
    outline: 'bg-transparent border border-sand-400 text-sand-800 hover:bg-sand-100 focus:ring-forest-600',
    ghost: 'bg-transparent text-sand-700 hover:bg-sand-200/60 focus:ring-forest-600',
    danger: 'bg-red-700 text-white hover:bg-red-800 border border-red-900 focus:ring-red-600'
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5'
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span className="h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
};
