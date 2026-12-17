import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  signInStart,
  signInSuccess,
  signInFailure,
} from '../redux/user/userSlice';
import OAuth from '../components/OAuth';

export default function SignIn() {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const { loading, error } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(signInStart());
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(signInFailure(data.message));
        return;
      }
      dispatch(signInSuccess(data));
      navigate('/');
    } catch (error) {
      dispatch(signInFailure(error.message));
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Branded Image Panel (Edge-to-Edge) */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden">
        <img
          src="/hero.jpeg"
          alt="Verified homes on Miestate"
          className="absolute inset-0 w-full h-full object-cover object-bottom scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#102A43]/95 via-[#174A8B]/80 to-[#13865D]/75" />

        {/* Clean Logo */}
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
        <div className="relative z-10 my-auto max-w-md">
          <h1 className="text-4xl font-bold leading-tight mb-3">
            Welcome back to stress-free house hunting.
          </h1>
          <p className="text-slate-200 text-sm leading-relaxed">
            Sign in to request property availability, unlock direct landlord
            contacts securely, and manage your saved homes in one place.
          </p>
        </div>

        {/* Bottom Trust Stats */}
        <div className="relative z-10 grid grid-cols-3 gap-4 pt-5 border-t border-white/20 max-w-md">
          <div>
            <p className="text-lg font-bold text-white">100%</p>
            <p className="text-xs text-slate-200">Verified Homes</p>
          </div>
          <div>
            <p className="text-lg font-bold text-emerald-300">Fast</p>
            <p className="text-xs text-slate-200">Direct Contact</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">Safe</p>
            <p className="text-xs text-slate-200">Trusted Process</p>
          </div>
        </div>
      </div>

      {/* Right Form Panel (Edge-to-Edge) */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12 lg:p-16 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile Logo Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-6">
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

          <div className="mb-6 text-center lg:text-left">
            <h1 className="text-3xl font-bold text-[#102A43]">Sign In</h1>
            <p className="text-sm text-slate-500 mt-1">
              Enter your account details to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#174A8B] focus:ring-2 focus:ring-[#174A8B]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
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
                  placeholder="Enter your password"
                  id="password"
                  required
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-14 text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#174A8B] focus:ring-2 focus:ring-[#174A8B]/20 transition-all"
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
              className="w-full bg-[#102A43] hover:bg-[#174A8B] text-white py-3.5 rounded-xl uppercase tracking-wider font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-70 mt-1 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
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

          <div className="flex items-center justify-center lg:justify-start gap-2 mt-5 text-sm text-slate-600">
            <p>Don&apos;t have an account?</p>
            <Link
              to="/sign-up"
              className="font-semibold text-[#13865D] hover:text-[#102A43] hover:underline transition"
            >
              Sign up
            </Link>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center font-medium">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}