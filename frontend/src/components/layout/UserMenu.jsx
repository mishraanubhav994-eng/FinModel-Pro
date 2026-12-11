import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon, Shield, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserMenu = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg border border-sand-300 hover:border-sand-400 bg-sand-100/60 transition-all text-left focus:outline-none focus:ring-1 focus:ring-forest-700"
      >
        <div className="h-7 w-7 rounded-md bg-forest-900 text-sand-100 flex items-center justify-center font-semibold text-xs border border-forest-800">
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="hidden sm:block text-left leading-tight">
          <p className="text-xs font-semibold text-sand-900 leading-none">{user?.name || 'Analyst'}</p>
          <span className="text-[10px] text-forest-700 font-medium capitalize">{user?.role || 'User'}</span>
        </div>
        <ChevronDown className={`h-3.5 w-3.5 text-sand-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-md bg-white border border-sand-300 shadow-lg py-1.5 z-50 text-sm animate-in fade-in zoom-in-95 duration-100">
          <div className="px-4 py-2 border-b border-sand-200">
            <p className="font-medium text-sand-900 truncate">{user?.name}</p>
            <p className="text-xs text-sand-500 truncate">{user?.email}</p>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-forest-100 text-forest-900 border border-forest-300/40">
                <Shield className="h-2.5 w-2.5 mr-1" />
                {user?.role?.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="py-1">
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/settings');
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-sand-800 hover:bg-sand-100 transition-colors text-left"
            >
              <UserIcon className="h-3.5 w-3.5 text-sand-600" />
              <span>Profile & Security</span>
            </button>
          </div>

          <div className="border-t border-sand-200 pt-1">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-700 hover:bg-red-50 transition-colors text-left font-medium"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
