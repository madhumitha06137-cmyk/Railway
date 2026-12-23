import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap shrink-0 text-sm font-medium transition-colors duration-150 ${
    isActive
      ? 'text-[#102A43] underline decoration-[#2563EB] decoration-2 underline-offset-8'
      : 'text-slate-600 hover:text-[#102A43]'
  }`;

export function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    notify('You have been signed out.', 'info');
    navigate('/');
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display whitespace-nowrap shrink-0 text-xl font-bold tracking-tight text-[#102A43]"
        >
          RailReserve
        </Link>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/trains" className={navLinkClass}>
            Find Trains
          </NavLink>
          <NavLink
            to={isAdmin ? '/admin' : '/dashboard/bookings'}
            className={navLinkClass}
          >
            {isAdmin ? 'Admin Portal' : 'My Bookings'}
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Zone 3: Primary auth action */}
        <div className="hidden items-center gap-4 shrink-0 md:flex">
          {isAuthenticated && user ? (
            <>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-700 hover:text-[#102A43]"
              >
                {user.name.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="whitespace-nowrap shrink-0 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e3f60]"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-600 transition-colors hover:text-[#102A43]"
              >
                Register
              </Link>
              <Link
                to="/login"
                className="whitespace-nowrap shrink-0 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
              >
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#102A43] hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50"
            >
              Home
            </Link>
            <Link
              to="/trains"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50"
            >
              Find Trains
            </Link>
            <Link
              to={isAdmin ? '/admin' : '/dashboard/bookings'}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50"
            >
              {isAdmin ? 'Admin Portal' : 'My Bookings'}
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50"
            >
              About
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50"
            >
              Contact
            </Link>
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-[#102A43]"
                >
                  {isAdmin ? 'Admin Dashboard' : 'Customer Dashboard'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#102A43] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-[#102A43]"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
