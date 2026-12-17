import {
  FaHome,
  FaGlobe,
  FaQuestionCircle,
  FaChevronDown,
  FaBars,
  FaTimes,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect, useState, useRef } from 'react';
import MiestateLogo from './MiestateLogo';

const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2313865D'><circle cx='12' cy='12' r='12' fill='%23E6F4EA'/><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const profileMenuRef = useRef(null);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="bg-[#003580] text-white sticky top-0 z-50 shadow-md w-full">
      {/* Hide native scrollbars for touch scrolling */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Top Header Row */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center gap-2">
        {/* Left Side: Plain White Badge with Simple M + MiEstate */}
        {/* Left Side: Logo Centered/Nudged Down Beside MiEstate + Tagline */}
        <Link to="/" className="inline-flex items-center gap-2.5 shrink-0">
          <MiestateLogo className="h-7 sm:h-8 w-auto translate-y-0" />
          <div className="flex flex-col items-start text-left">
            <span className="font-bold text-lg sm:text-xl tracking-tight text-white leading-tight">
              Miestate
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-300 font-normal tracking-wide leading-none mt-0.5">
              Find a place to call home
            </span>
          </div>
        </Link>

        {/* Right Side Controls + Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium shrink-0">
          <span className="text-xs bg-blue-900/60 hover:bg-blue-900 px-2.5 py-1 rounded text-slate-200 font-semibold transition">
            NGN ₦
          </span>

          <button
            type="button"
            className="hidden sm:flex items-center justify-center h-8 w-8 rounded-full hover:bg-blue-900/80 transition text-slate-200"
          >
            <FaGlobe className="text-sm" />
          </button>

          <Link
            to="/help"
            className="hidden sm:flex items-center justify-center h-8 w-8 rounded-full hover:bg-blue-900/80 transition text-slate-200"
          >
            <FaQuestionCircle className="text-sm" />
          </Link>

          {currentUser && currentUser.isAdmin && (
            <Link
              to="/"
              className="bg-emerald-600 text-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded text-xs font-bold hover:bg-emerald-500 transition"
            >
              Admin
            </Link>
          )}

          {currentUser ? (
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 focus:outline-none cursor-pointer"
              >
                <img
                  src={currentUser?.avatar || DEFAULT_AVATAR}
                  alt={currentUser?.username || 'profile'}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                  className="rounded-full h-8 w-8 object-cover border-2 border-emerald-400"
                />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-slate-900 text-slate-200 shadow-2xl rounded-xl py-2 z-[100] flex flex-col border border-slate-800">
                  <div className="px-4 py-2 border-b border-slate-800 text-slate-400 truncate">
                    Signed in as <br />
                    <span className="text-white font-semibold">
                      {currentUser.username}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="px-4 py-2 hover:bg-slate-800 transition"
                  >
                    Profile Settings
                  </Link>
                  <Link
                    to={
                      currentUser?.isAdmin ||
                      currentUser?.email === 'ugochukwumickel15@gmail.com'
                        ? '/'
                        : '/dashboard'
                    }
                    onClick={() => setShowProfileMenu(false)}
                    className="px-4 py-2 hover:bg-slate-800 transition"
                  >
                    My Dashboard
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/sign-up"
                className="bg-white text-[#003580] px-3 py-1.5 rounded text-xs font-bold hover:bg-slate-100 transition shadow-sm"
              >
                Register
              </Link>
              <Link
                to="/sign-in"
                className="bg-white text-[#003580] px-3 py-1.5 rounded text-xs font-bold hover:bg-slate-100 transition shadow-sm"
              >
                Sign in
              </Link>
            </div>
          )}

          {/* Hamburger Button for Small / Phone Devices */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg bg-blue-900/70 hover:bg-blue-900 text-white transition focus:outline-none cursor-pointer"
          >
            {mobileMenuOpen ? (
              <FaTimes className="text-base" />
            ) : (
              <FaBars className="text-base" />
            )}
          </button>
        </div>
      </div>

      {/* Category Navigation Bar (Desktop / Tablet) */}
      <div className="hidden md:block w-full bg-[#003580] pt-1 pb-3 relative">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-2 text-xs sm:text-sm font-medium">
          {/* Scrollable Nav Items */}
          <div className="flex items-center gap-3 sm:gap-6 overflow-x-auto no-scrollbar scroll-smooth py-1 pr-2 w-full">
            <Link
              to="/search?type=rent"
              className="flex items-center gap-2 bg-blue-900/90 hover:bg-blue-900 px-4 py-2 rounded-full border border-blue-400/30 whitespace-nowrap shrink-0 text-white"
            >
              <FaHome className="text-white text-xs" /> Buy / Rent
            </Link>

            <Link
              to="/properties"
              className="hover:text-slate-300 transition whitespace-nowrap shrink-0 text-slate-200 font-medium"
            >
              Properties
            </Link>

            <Link
              to="/locations"
              className="hover:text-slate-300 transition whitespace-nowrap shrink-0 text-slate-200 font-medium"
            >
              Locations
            </Link>

            <Link
              to="/property-types"
              className="hover:text-slate-300 transition whitespace-nowrap shrink-0 text-slate-200 font-medium"
            >
              Property Types
            </Link>

            <Link
              to="/about"
              className="hover:text-slate-300 transition whitespace-nowrap shrink-0 text-slate-200 font-medium"
            >
              About Us
            </Link>
          </div>

          {/* MORE DROPDOWN */}
          <div className="relative whitespace-nowrap shrink-0 z-50" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="flex items-center gap-1 hover:text-slate-300 transition text-slate-200 font-medium focus:outline-none py-1 cursor-pointer"
            >
              <span>More</span>
              <FaChevronDown
                className={`text-[9px] transition-transform ${
                  showMoreMenu ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-slate-900 text-slate-200 shadow-2xl rounded-xl py-2 z-[100] flex flex-col border border-slate-800">
                <Link
                  to="/how-it-works"
                  onClick={() => setShowMoreMenu(false)}
                  className="px-4 py-2 hover:bg-slate-800 transition"
                >
                  How It Works
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setShowMoreMenu(false)}
                  className="px-4 py-2 hover:bg-slate-800 transition"
                >
                  Inspection Guide &amp; FAQ
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setShowMoreMenu(false)}
                  className="px-4 py-2 hover:bg-slate-800 transition"
                >
                  Contact Support
                </Link>
                <div className="border-t border-slate-800 my-1"></div>
                <Link
                  to="/terms"
                  onClick={() => setShowMoreMenu(false)}
                  className="px-4 py-2 hover:bg-slate-800 transition"
                >
                  Terms &amp; Conditions
                </Link>
                <Link
                  to="/privacy"
                  onClick={() => setShowMoreMenu(false)}
                  className="px-4 py-2 hover:bg-slate-800 transition"
                >
                  Privacy Policy
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Hamburger Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#102A43] border-t border-blue-900/80 px-4 py-3 space-y-1.5 text-sm font-medium shadow-xl">
          <Link
            to="/search?type=rent"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 bg-[#174A8B] hover:bg-[#13865D] px-4 py-2.5 rounded-xl text-white font-semibold transition"
          >
            <FaHome className="text-white text-xs" />
            <span>Buy / Rent</span>
          </Link>

          <Link
            to="/properties"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-slate-200 hover:bg-white/10 transition"
          >
            Properties
          </Link>

          <Link
            to="/locations"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-slate-200 hover:bg-white/10 transition"
          >
            Locations
          </Link>

          <Link
            to="/property-types"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-slate-200 hover:bg-white/10 transition"
          >
            Property Types
          </Link>

          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-slate-200 hover:bg-white/10 transition"
          >
            About Us
          </Link>

          <div className="border-t border-slate-700/80 pt-2 mt-2 space-y-1 text-xs text-slate-300">
            <Link
              to="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-lg hover:bg-white/10 transition"
            >
              How It Works
            </Link>
            <Link
              to="/faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-lg hover:bg-white/10 transition"
            >
              Inspection Guide &amp; FAQ
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-lg hover:bg-white/10 transition"
            >
              Contact Support
            </Link>
            <Link
              to="/help"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-lg hover:bg-white/10 transition"
            >
              Help Center
            </Link>
            <div className="flex items-center justify-between px-4 py-2 text-[11px] text-slate-400">
              <Link
                to="/terms"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-white transition"
              >
                Terms &amp; Conditions
              </Link>
              <Link
                to="/privacy"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-white transition"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}