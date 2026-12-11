import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = (role = 'analyst') => {
    if (role === 'analyst') {
      setEmail('analyst@finmodelpro.com');
      setPassword('AnalystPass123!');
    } else {
      setEmail('admin@finmodelpro.com');
      setPassword('AdminPass123!');
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Icon */}
        <div className="mx-auto h-12 w-12 rounded-xl bg-forest-950 border border-sand-400/40 flex items-center justify-center text-sand-300 shadow-md">
          <TrendingUp className="h-6 w-6 text-sand-300" />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-forest-950 font-sans">
          FinModel <span className="text-sand-600 font-light">Pro</span>
        </h2>
        <p className="mt-1 text-xs text-sand-600 tracking-wide uppercase font-semibold">
          Investment Banking Financial Model Generator
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-sand-300 rounded-xl sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="rounded-md bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Institutional Email
              </label>
              <div className="mt-1.5 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-sand-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@boutique-ib.com"
                  className="fin-input pl-9"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="mt-1.5 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-sand-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="fin-input pl-9"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              isLoading={isLoading}
            >
              <span>Access Financial Workspace</span>
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>

            {/* Quick Demo Credentials */}
            <div className="pt-2 border-t border-sand-200">
              <div className="flex items-center justify-between text-xs text-sand-500 mb-2">
                <span>Quick Fill Demo Analyst:</span>
                <button
                  type="button"
                  onClick={() => handleDemoFill('analyst')}
                  className="text-forest-700 font-semibold hover:underline"
                >
                  Fill Analyst Creds
                </button>
              </div>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-sand-600">
            <span>Don't have an analyst account? </span>
            <Link to="/register" className="font-semibold text-forest-800 hover:text-forest-950 underline">
              Register firm account
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center flex items-center justify-center gap-2 text-[11px] text-sand-500">
          <ShieldCheck className="h-3.5 w-3.5 text-forest-600" />
          <span>SOC2 & IB-Grade 256-Bit Encrypted Architecture</span>
        </div>
      </div>
    </div>
  );
};
