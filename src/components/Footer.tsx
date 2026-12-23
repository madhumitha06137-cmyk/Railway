import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-[#102A43] text-slate-300">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <span className="font-display text-xl font-bold tracking-tight text-white">
              RailReserve
            </span>
            <p className="mt-3 text-sm leading-relaxed text-slate-300/90">
              Dependable railway ticketing, verified seat allocation, and straightforward journey
              management across major corridors.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/trains" className="hover:text-white transition-colors">
                  Find Trains
                </Link>
              </li>
              <li>
                <Link to="/dashboard/bookings" className="hover:text-white transition-colors">
                  My Bookings &amp; PNR
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About RailReserve
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Account</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Passenger Desk</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300/90">
              <li>support@railreserve.in</li>
              <li className="font-mono tabular-nums">+91 1800 419 7245</li>
              <li>Central Railway Concourse, New Delhi</li>
              <li>Daily · 06:00 – 22:00 IST</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} RailReserve Portal. All rights reserved.</p>
          <p>
            Policy note: Cancellation refund amounts are calculated estimates and are not processed
            through a live payment gateway.
          </p>
        </div>
      </div>
    </footer>
  );
}
