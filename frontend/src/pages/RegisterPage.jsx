import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, Lock, Mail, User, ArrowRight, Building } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';

export const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('analyst');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    try {
      await register({ name, email, password, role });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto h-12 w-12 rounded-xl bg-forest-950 border border-sand-400/40 flex items-center justify-center text-sand-300 shadow-md">
          <TrendingUp className="h-6 w-6 text-sand-300" />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-forest-950 font-sans">
          Register Firm Account
        </h2>
        <p className="mt-1 text-xs text-sand-600 tracking-wide uppercase font-semibold">
          FinModel Pro Institutional Platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-sand-300 rounded-xl sm:px-10">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="rounded-md bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Full Name
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-sand-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alexander Vance"
                  className="fin-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Institutional Email
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-sand-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="a.vance@boutique-ib.com"
                  className="fin-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-sand-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="fin-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-sand-800 uppercase tracking-wider">
                Role Classification
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('analyst')}
                  className={`p-2.5 rounded-md border text-left text-xs transition-all ${
                    role === 'analyst'
                      ? 'border-forest-700 bg-forest-50/70 text-forest-950 font-semibold shadow-xs ring-1 ring-forest-700'
                      : 'border-sand-300 bg-white text-sand-700 hover:bg-sand-50'
                  }`}
                >
                  <div className="font-semibold">Financial Analyst</div>
                  <div className="text-[10px] text-sand-500 font-normal mt-0.5">Model builder & audit</div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`p-2.5 rounded-md border text-left text-xs transition-all ${
                    role === 'admin'
                      ? 'border-forest-700 bg-forest-50/70 text-forest-950 font-semibold shadow-xs ring-1 ring-forest-700'
                      : 'border-sand-300 bg-white text-sand-700 hover:bg-sand-50'
                  }`}
                >
                  <div className="font-semibold">Managing Director</div>
                  <div className="text-[10px] text-sand-500 font-normal mt-0.5">Admin & approvals</div>
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              <span>Create Firm Account</span>
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-sand-600">
            <span>Already have an account? </span>
            <Link to="/login" className="font-semibold text-forest-800 hover:text-forest-950 underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
