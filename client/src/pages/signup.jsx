import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OAuth from '../components/OAuth';

export default function SignUp() {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        setError(data.message);
        setLoading(false);
        return;
      }
      setLoading(false);
      setError(null);
      navigate('/sign-in');
    } catch (error) {
      setLoading(false);
      setError(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-slate-200/70">
        {/* Left Branded Panel */}
        <div className="relative hidden lg:flex flex-col justify-between p-9 text-white overflow-hidden bg-gradient-to-br from-[#102A43] via-[#174A8B] to-[#13865D]">
          {/* Subtle decorative glows */}
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-blue-300/15 blur-3xl" />

          {/* Clean Logo (no border) */}
          <div className="relative z-10 flex items-center gap-2.5">
            <img
              src="/logo(1).svg"
              alt="Miestate Logo"
              className="h-9 w-9 object-contain"
            />
            <div>
              <h2 className="text-xl font-bold tracking-tight leading-none">
                Miestate
              </h2>
              <p className="text-[11px] text-slate-200 mt-0.5">
                Find a place to call home
              </p>
            </div>
          </div>

          {/* Center Pitch */}
          <div className="relative z-10 my-auto py-6">
            <h1 className="text-3xl font-bold leading-snug mb-2.5">
              Your next home in Lagos starts right here.
            </h1>
            <p className="text-slate-200 text-sm leading-relaxed max-w-sm">
              Join Miestate to browse verified apartments, confirm availability
              before paying, and connect directly with property owners.
            </p>
          </div>

          {/* Bottom Feature Checklist */}
          <div className="relative z-10 flex flex-col gap-2 pt-4 border-t border-white/20 text-sm text-slate-100">
            <div className="flex items-center gap-2">
              <span className="h-5 w-5 rounded-full bg-[#13865D] flex items-center justify-center text-xs font-bold shrink-0">
                ✓
              </span>
              <span>Check property availability before unlocking</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-5 rounded-full bg-[#13865D] flex items-center justify-center text-xs font-bold shrink-0">
                ✓
              </span>
              <span>Save favorite listings &amp; track your unlocks</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-5 rounded-full bg-[#13865D] flex items-center justify-center text-xs font-bold shrink-0">
                ✓
              </span>
              <span>Instant email updates from Miestate Support</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-9 flex flex-col justify-center">
          {/* Mobile Logo Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-5">
            <img
              src="/logo(1).svg"
              alt="Miestate Logo"
              className="h-9 w-9 object-contain"
            />
            <div>
              <h2 className="text-xl font-bold text-[#102A43] leading-none">
                Miestate
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Find a place to call home
              </p>
            </div>
          </div>

          <div className="mb-5 text-center lg:text-left">
            <h1 className="text-2xl font-bold text-[#102A43]">Create Account</h1>
            <p className="text-sm text-slate-500 mt-1">
              Sign up in seconds to unlock full Miestate access
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
              >
                Username
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-slate-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Choose a username"
                  id="username"
                  required
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-11 pr-4 text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#174A8B] focus:ring-2 focus:ring-[#174A8B]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
              >
                Email Address
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-slate-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  id="email"
                  required
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-11 pr-4 text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#174A8B] focus:ring-2 focus:ring-[#174A8B]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-slate-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  id="password"
                  required
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-11 pr-14 text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#174A8B] focus:ring-2 focus:ring-[#174A8B]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 text-xs font-semibold text-slate-500 hover:text-[#174A8B] transition"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-[#102A43] hover:bg-[#174A8B] text-white py-3 rounded-xl uppercase tracking-wider font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-70 mt-1 cursor-pointer"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>

            <div className="flex items-center gap-3 my-0.5">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400 uppercase">
                or
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <OAuth />
          </form>

          <div className="flex items-center justify-center lg:justify-start gap-2 mt-4 text-sm text-slate-600">
            <p>Already have an account?</p>
            <Link
              to="/sign-in"
              className="font-semibold text-[#13865D] hover:text-[#102A43] hover:underline transition"
            >
              Sign in
            </Link>
          </div>

          {error && (
            <div className="mt-4 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center font-medium">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}