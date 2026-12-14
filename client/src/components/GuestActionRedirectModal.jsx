import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import MiestateLogo from './MiestateLogo';

export default function GuestActionRedirectModal({
  isOpen,
  actionName = 'continue',
  onClose,
  redirectTo = '/sign-up',
  seconds = 3,
}) {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(seconds);

  useEffect(() => {
    if (!isOpen) return;

    setCountdown(seconds);

    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    const timer = setTimeout(() => {
      if (onClose) onClose();
      navigate(redirectTo);
    }, seconds * 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [isOpen, seconds, redirectTo, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-[#102A43]">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <MiestateLogo className="h-6 w-auto" />
            <span className="font-bold text-sm">MiEstate</span>
          </div>
        </div>

        <h3 className="mt-4 text-lg font-extrabold tracking-tight text-[#102A43]">
          Sign Up required to {actionName}
        </h3>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
          You can freely browse properties, locations, and property types on
          MiEstate. Please sign up to use{' '}
          <span className="font-semibold text-[#102A43]">{actionName}</span>.
          Redirecting you to the sign-up page in{' '}
          <span className="font-bold text-[#174A8B]">{countdown}s</span>...
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 pt-2">
          <Link
            to="/sign-up"
            onClick={() => onClose && onClose()}
            className="rounded-lg bg-[#174A8B] hover:bg-[#102A43] text-white text-xs font-bold px-4 py-2 transition"
          >
            Sign Up Now
          </Link>

          <button
            type="button"
            onClick={() => {
              if (onClose) onClose();
              navigate(redirectTo);
            }}
            className="text-xs font-semibold text-slate-500 hover:text-[#102A43] transition cursor-pointer"
          >
             SignUp page →
          </button>
        </div>
      </div>
    </div>
  );
}