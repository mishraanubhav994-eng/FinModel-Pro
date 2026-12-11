import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building2,
  Key,
  Globe
} from 'lucide-react';
import { settingsService } from '../services/settingsService';
import { Button } from '../components/common/Button';

export const SettingsPage = () => {
  const [profile, setProfile] = useState({ name: '', email: '', role: '' });
  const [preferences, setPreferences] = useState({});

  // Form states
  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await settingsService.getSettings();
      if (res.success && res.data) {
        setProfile(res.data.user || {});
        setName(res.data.user?.name || '');
        setPreferences(res.data.preferences || {});
      }
    } catch (err) {
      setError(err.message || 'Failed to load user settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setIsUpdatingProfile(true);
      setError(null);
      setSuccessMsg(null);

      const res = await settingsService.updateProfile({ name });
      if (res.success) {
        setSuccessMsg('Profile updated successfully');
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    try {
      setIsUpdatingPassword(true);
      setError(null);
      setSuccessMsg(null);

      const res = await settingsService.changePassword({
        currentPassword,
        newPassword
      });

      if (res.success) {
        setSuccessMsg('Password changed successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      setError(err.message || 'Failed to change password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-72 bg-sand-200 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-white border border-sand-300 rounded-lg" />
          <div className="h-64 bg-white border border-sand-300 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="border-b border-sand-200 pb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1 block">
          Platform Governance
        </span>
        <h1 className="text-2xl font-bold text-forest-950 font-sans flex items-center gap-2.5">
          <Settings className="h-6 w-6 text-forest-700" />
          <span>User Settings & Preferences</span>
        </h1>
        <p className="text-xs text-sand-600 mt-1">
          Manage your analyst identity, password credentials, and financial calculation precision preferences.
        </p>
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

      {successMsg && (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <Button variant="outline" size="xs" onClick={() => setSuccessMsg(null)}>
            Dismiss
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="bg-white rounded-lg border border-sand-300 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 border-b border-sand-200 pb-3">
            <User className="h-5 w-5 text-forest-700" />
            <h3 className="text-sm font-bold text-forest-950">Analyst Profile</h3>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs bg-sand-50 border border-sand-300 rounded px-3 py-2 text-sand-900 focus:outline-none focus:border-forest-700 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                Institutional Email
              </label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full text-xs bg-sand-100 border border-sand-200 rounded px-3 py-2 text-sand-600 cursor-not-allowed font-mono"
              />
              <span className="text-[10px] text-sand-400 mt-1 block">
                Contact your Managing Director to modify your firm email.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                Security Role
              </label>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-forest-50 border border-forest-300 text-forest-900 font-bold uppercase text-[10px] tracking-wider">
                <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
                {profile.role || 'Analyst'}
              </span>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                size="sm"
                type="submit"
                disabled={isUpdatingProfile}
              >
                {isUpdatingProfile ? 'Saving...' : 'Update Profile'}
              </Button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-white rounded-lg border border-sand-300 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 border-b border-sand-200 pb-3">
            <Lock className="h-5 w-5 text-forest-700" />
            <h3 className="text-sm font-bold text-forest-950">Password & Credentials</h3>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full text-xs bg-sand-50 border border-sand-300 rounded px-3 py-2 text-sand-900 focus:outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                New Password (Min 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full text-xs bg-sand-50 border border-sand-300 rounded px-3 py-2 text-sand-900 focus:outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full text-xs bg-sand-50 border border-sand-300 rounded px-3 py-2 text-sand-900 focus:outline-none focus:border-forest-700"
              />
            </div>

            <div className="pt-2">
              <Button
                variant="secondary"
                size="sm"
                type="submit"
                disabled={isUpdatingPassword}
              >
                {isUpdatingPassword ? 'Updating Password...' : 'Change Password'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Platform & Engine Specifications */}
      <div className="bg-white rounded-lg border border-sand-300 p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-forest-950 border-b border-sand-200 pb-2 flex items-center gap-2">
          <Globe className="h-4 w-4 text-forest-700" />
          <span>Financial Engine & Precision Specifications</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 rounded-lg bg-sand-50 border border-sand-200">
            <span className="text-[10px] uppercase font-sans font-semibold text-sand-500 block mb-1">
              Arithmetic Fidelity
            </span>
            <strong className="text-forest-950">Decimal.js Arbitrary-Scale</strong>
            <p className="text-[10px] text-sand-500 font-sans mt-0.5">Zero floating-point rounding plugs</p>
          </div>

          <div className="p-3 rounded-lg bg-sand-50 border border-sand-200">
            <span className="text-[10px] uppercase font-sans font-semibold text-sand-500 block mb-1">
              Design System Theme
            </span>
            <strong className="text-forest-950">Forest Green & Sand Beige</strong>
            <p className="text-[10px] text-sand-500 font-sans mt-0.5">Bespoke investment banking palette</p>
          </div>

          <div className="p-3 rounded-lg bg-sand-50 border border-sand-200">
            <span className="text-[10px] uppercase font-sans font-semibold text-sand-500 block mb-1">
              Audit Trail Compliance
            </span>
            <strong className="text-emerald-800">Immutable Version Logs</strong>
            <p className="text-[10px] text-sand-500 font-sans mt-0.5">One-click snapshot rollbacks enabled</p>
          </div>
        </div>
      </div>
    </div>
  );
};
