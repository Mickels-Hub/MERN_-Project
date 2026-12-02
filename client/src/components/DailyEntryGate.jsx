import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { signOutUserSuccess } from '../redux/user/userSlice';

export default function DailyEntryGate() {
  const { currentUser } = useSelector((state) => state.user);
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const getTodayKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  };

  useEffect(() => {
    // Strictly hidden for guests
    if (!currentUser || !currentUser._id) {
      setIsOpen(false);
      return;
    }

    const today = getTodayKey();
    const storageKey = `miestate_daily_gate_${currentUser._id}`;
    const lastSeenDate = localStorage.getItem(storageKey);

    if (lastSeenDate !== today) {
      setIsOpen(true);
    }
  }, [currentUser]);

  if (!currentUser || !isOpen) return null;

  const markSeenForToday = () => {
    const today = getTodayKey();
    localStorage.setItem(`miestate_daily_gate_${currentUser._id}`, today);
    setIsOpen(false);
  };

 const handleReauthenticate = async () => {
    markSeenForToday();
    try {
      await fetch('/api/auth/signout');
    } catch (err) {
      console.error(err);
    }
    localStorage.removeItem('persist:root');
    if (signOutUserSuccess) {
      dispatch(signOutUserSuccess());
    }
    navigate('/sign-in');
  };

  const handleLimitedMode = async () => {
    markSeenForToday();
    try {
      await fetch('/api/auth/signout');
    } catch (err) {
      console.error(err);
    }
    localStorage.removeItem('persist:root');
    if (signOutUserSuccess) {
      dispatch(signOutUserSuccess());
    }
    navigate('/');
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-[#071526] via-[#102A43] to-[#0B2239] overflow-hidden p-4">
      {/* Stylish Deep Blue Architectural Mesh & Glows */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(96, 165, 250, 0.45) 1px, transparent 0)',
          backgroundSize: '36px 36px',
        }}
      />
      <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-[#174A8B]/40 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 right-1/4 w-[460px] h-[460px] bg-[#1D63B8]/30 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[340px] border border-sky-400/10 rounded-full rotate-12 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[860px] h-[440px] border border-blue-400/10 rounded-full -rotate-6 pointer-events-none" />

      {/* Center Card */}
      <div className="relative z-10 w-full max-w-md bg-[#0E2036]/90 border border-blue-400/20 rounded-2xl shadow-[0_25px_70px_rgba(3,10,24,0.75)] p-8 text-center backdrop-blur-xl">
        <div className="mx-auto mb-5 h-1 w-14 rounded-full bg-gradient-to-r from-[#174A8B] via-sky-400 to-[#13865D]" />

        <h2 className="text-2xl font-bold text-white tracking-tight">
          Welcome back, {currentUser.username || 'Member'}
        </h2>

        <p className="text-xs font-semibold text-blue-100/85 mt-2 leading-relaxed">
          Explore verified properties, unlock direct contacts, and manage listings securely.
        </p>

        <p className="text-xs text-rose-400 leading-relaxed mt-3 px-2">
          Your daily session checkpoint is active. Please confirm your active session or re-authenticate to continue using Miestate today.
        </p>

        <div className="mt-6 space-y-2.5 text-left">
          

          <button
            onClick={handleReauthenticate}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#152C49] hover:bg-[#1B375B] border border-blue-400/20 text-blue-50 text-sm font-medium transition cursor-pointer"
          >
            <svg className="w-4 h-4 text-sky-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Re-authenticate with Email</span>
          </button>

          <button
            onClick={handleReauthenticate}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#152C49] hover:bg-[#1B375B] border border-blue-400/20 text-blue-50 text-sm font-medium transition cursor-pointer"
          >
            <svg className="w-4 h-4 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Switch Account</span>
          </button>
        </div>

        <div className="mt-5 mb-2.5 flex items-center justify-between text-xs text-blue-200/70 px-1">
          <span>Or, browse right away with quick view</span>
          <span className="w-4 h-4 rounded-full bg-blue-900/80 border border-blue-400/30 text-blue-200 inline-flex items-center justify-center text-[10px]">
            i
          </span>
        </div>

        <button
          onClick={handleLimitedMode}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#12263F] hover:bg-[#183252] border border-blue-400/15 text-blue-100/90 text-sm font-medium transition cursor-pointer"
        >
          <svg className="w-4 h-4 text-sky-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span>Go to Homepage Feed</span>
        </button>

        <p className="mt-5 text-[11px] text-blue-200/50 leading-relaxed">
          By continuing to use Miestate, you agree to our{' '}
          <span className="text-blue-200/80 underline">Terms of Service</span> and{' '}
          <span className="text-blue-200/80 underline">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}