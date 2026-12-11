import React from 'react';
import { Breadcrumb } from './Breadcrumb';
import { UserMenu } from './UserMenu';
import { Bell, Sparkles } from 'lucide-react';

export const Topbar = () => {
  return (
    <header className="h-16 px-6 bg-sand-50/90 backdrop-blur border-b border-sand-300 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <Breadcrumb />
      </div>

      <div className="flex items-center gap-3">
        {/* Market Status Pill */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest-100/60 border border-forest-300/40 text-[11px] font-medium text-forest-800">
          <span className="h-1.5 w-1.5 rounded-full bg-forest-600 animate-pulse" />
          <span>IB Engine Connected</span>
        </div>

        {/* Notifications Icon Button */}
        <button
          className="p-2 rounded-md text-sand-600 hover:text-forest-900 hover:bg-sand-200/60 transition-colors relative focus:outline-none"
          title="Audit Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-forest-700 rounded-full" />
        </button>

        {/* Separator */}
        <div className="h-5 w-px bg-sand-300" />

        {/* User Menu */}
        <UserMenu />
      </div>
    </header>
  );
};
