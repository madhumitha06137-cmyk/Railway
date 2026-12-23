import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  Search,
  User,
  LogOut,
  X,
  XCircle,
} from 'lucide-react';
import { api, extractErrorMessage } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TicketCard } from '../components/TicketCard';
import type { Booking, CancellationPolicy } from '../types';

type CustomerTab = 'overview' | 'bookings' | 'cancel' | 'profile';

interface CustomerDashboardProps {
  initialTab?: CustomerTab;
}

export function CustomerDashboard({ initialTab = 'overview' }: CustomerDashboardProps) {
  const { user, logout, updateProfile } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<CustomerTab>(initialTab);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [pnrQuery, setPnrQuery] = useState('');

  // Ticket viewer modal
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);

  // Cancellation state (shared modal + tab)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelPolicy, setCancelPolicy] = useState<CancellationPolicy | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Direct PNR lookup tab
  const [lookupPnr, setLookupPnr] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    booking: Booking;
    policy: CancellationPolicy | null;
  } | null>(null);

  // Profile form
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileMobile, setProfileMobile] = useState(user?.mobile || '');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setProfileName(user?.name || '');
    setProfileMobile(user?.mobile || '');
  }, [user]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ bookings: Booking[] }>('/bookings/my');
      setBookings(res.data.bookings || []);
    } catch {
      notify('Unable to load your bookings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const stats = {
    total: bookings.length,
    upcoming: bookings.filter((b) => b.status === 'Confirmed').length,
    completed: bookings.filter((b) => b.status === 'Completed').length,
    cancelled: bookings.filter((b) => b.status === 'Cancelled').length,
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'All' && b.status !== statusFilter) return false;
    if (pnrQuery.trim() && !b.pnr.toLowerCase().includes(pnrQuery.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const openCancelDialog = async (booking: Booking) => {
    setCancelTarget(booking);
    setCancelReason('');
    setCancelPolicy(null);
    try {
      const res = await api.get<{ booking: Booking; cancellationPolicy: CancellationPolicy | null }>(
        `/bookings/pnr/${encodeURIComponent(booking.pnr)}`
      );
      setCancelPolicy(res.data.cancellationPolicy);
    } catch {
      setCancelPolicy(null);
    }
  };

  const executeCancel = async (pnr: string, reason: string) => {
    setCancelling(true);
    try {
      const res = await api.post<{ booking: Booking }>(
        `/bookings/pnr/${encodeURIComponent(pnr)}/cancel`,
        { reason: reason.trim() || 'Passenger requested cancellation' }
      );
      notify(`Ticket ${pnr} cancelled and seats restored.`, 'success');
      setCancelTarget(null);
      setLookupResult((prev) =>
        prev && prev.booking.pnr === pnr ? { booking: res.data.booking, policy: null } : prev
      );
      await loadBookings();
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to cancel booking.'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handlePnrLookup = async (e: FormEvent) => {
    e.preventDefault();
    if (!lookupPnr.trim()) return;
    setLookupError('');
    setLookupLoading(true);
    setLookupResult(null);
    try {
      const res = await api.get<{ booking: Booking; cancellationPolicy: CancellationPolicy | null }>(
        `/bookings/pnr/${encodeURIComponent(lookupPnr.trim().toUpperCase())}`
      );
      setLookupResult({
        booking: res.data.booking,
        policy: res.data.cancellationPolicy,
      });
    } catch (err) {
      setLookupError(extractErrorMessage(err, 'No booking found for that PNR.'));
    } finally {
      setLookupLoading(false);
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name: profileName,
        mobile: profileMobile,
        newPassword: newPassword || undefined,
      });
      setNewPassword('');
      notify('Your profile has been updated.', 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to update profile.'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    notify('You have been signed out.', 'info');
    navigate('/');
  };

  const navItems: Array<{ id: CustomerTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'My Bookings', icon: Ticket },
    { id: 'cancel', label: 'Cancel Ticket', icon: XCircle },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  return (
    <div className="min-h-[82vh] bg-[#F5F7FA]">
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="no-print lg:col-span-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="border-b border-slate-100 pb-4">
                <p className="font-display text-base font-semibold text-[#102A43]">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>

              <nav className="mt-4 space-y-1" aria-label="Customer dashboard">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#102A43] text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-[#102A43]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
                <Link
                  to="/trains"
                  className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#102A43]"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  Search Trains
                </Link>
              </nav>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-6 flex w-full items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-rose-200 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9">
            {/* Overview */}
            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                      Welcome back, {user?.name?.split(' ')[0]}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                      Track upcoming journeys, view PNR records, and download printable e-tickets.
                    </p>
                  </div>
                  <Link
                    to="/trains"
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    Book New Journey
                  </Link>
                </div>

                {/* KPI Strip */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: 'Total Bookings', value: stats.total },
                    { label: 'Upcoming Journeys', value: stats.upcoming },
                    { label: 'Completed Journeys', value: stats.completed },
                    { label: 'Cancelled Tickets', value: stats.cancelled },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-5">
                      <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                      <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#102A43]">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Recent Bookings Preview */}
                <div className="rounded-xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h2 className="font-display text-base font-semibold text-[#102A43]">
                      Recent Bookings
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('bookings')}
                      className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                    >
                      View all
                    </button>
                  </div>
                  {loading ? (
                    <div className="p-6 text-sm text-slate-500">Loading bookings…</div>
                  ) : bookings.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-sm text-slate-600">You have not booked any journeys yet.</p>
                      <Link
                        to="/trains"
                        className="mt-4 inline-flex rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Find Trains
                      </Link>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                          <tr>
                            <th className="px-6 py-3">PNR</th>
                            <th className="px-6 py-3">Train &amp; Route</th>
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3 text-right">Fare</th>
                            <th className="px-6 py-3 text-right">Ticket</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {bookings.slice(0, 5).map((b) => (
                            <tr key={b.id} className="hover:bg-slate-50/70">
                              <td className="px-6 py-3.5 font-mono text-xs font-semibold tabular-nums text-[#102A43]">
                                {b.pnr}
                              </td>
                              <td className="px-6 py-3.5">
                                <p className="font-medium text-[#102A43]">{b.trainName}</p>
                                <p className="text-xs text-slate-500">
                                  {b.sourceCode} → {b.destinationCode} · {b.coachClass}
                                </p>
                              </td>
                              <td className="px-6 py-3.5 text-xs tabular-nums text-slate-600">
                                {formatDate(b.journeyDate)}
                              </td>
                              <td
                                className={`px-6 py-3.5 text-xs font-semibold ${
                                  b.status === 'Confirmed'
                                    ? 'text-emerald-700'
                                    : b.status === 'Cancelled'
                                      ? 'text-rose-700'
                                      : 'text-slate-600'
                                }`}
                              >
                                {b.status}
                              </td>
                              <td className="px-6 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#102A43]">
                                {formatCurrency(b.totalFare)}
                              </td>
                              <td className="px-6 py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedTicket(b)}
                                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                                >
                                  Open
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* My Bookings / History */}
            {tab === 'bookings' && (
              <div className="space-y-6">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                    My Bookings &amp; History
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={pnrQuery}
                      onChange={(e) => setPnrQuery(e.target.value)}
                      placeholder="Filter by PNR"
                      className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                    />
                    <div className="flex rounded-lg bg-slate-200/70 p-1">
                      {['All', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                            statusFilter === st
                              ? 'bg-white text-[#102A43] shadow-sm'
                              : 'text-slate-600 hover:text-[#102A43]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {loading ? (
                  <div className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white" />
                ) : filteredBookings.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
                    <p className="text-sm text-slate-600">No bookings match your current filter.</p>
                    <Link
                      to="/trains"
                      className="mt-4 inline-flex rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Search Trains
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredBookings.map((b) => (
                      <article key={b.id} className="rounded-xl border border-slate-200 bg-white p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                          <div>
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                              <h2 className="font-display text-lg font-semibold text-[#102A43]">
                                {b.trainName}
                              </h2>
                              <span className="font-mono text-xs tabular-nums text-slate-500">
                                {b.trainNumber} · PNR {b.pnr}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600">
                              {b.source} ({b.sourceCode}) → {b.destination} ({b.destinationCode}) ·{' '}
                              {formatDate(b.journeyDate)} · {b.coachClassName}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-semibold ${
                              b.status === 'Confirmed'
                                ? 'text-emerald-700'
                                : b.status === 'Cancelled'
                                  ? 'text-rose-700'
                                  : 'text-slate-600'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                          <div>
                            <p className="text-slate-500">Passengers</p>
                            <p className="mt-1 font-medium text-[#102A43]">
                              {b.passengers.map((p) => p.fullName).join(', ')}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Seats Allocated</p>
                            <p className="mt-1 font-mono font-medium text-[#102A43]">
                              {b.seatNumbers.join(', ')}
                            </p>
                          </div>
                          <div className="sm:text-right">
                            <p className="text-slate-500">Total Fare</p>
                            <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#102A43]">
                              {formatCurrency(b.totalFare)}
                            </p>
                          </div>
                        </div>

                        {b.status === 'Cancelled' && (
                          <p className="mt-3 text-xs text-rose-700">
                            Cancelled on {formatDate(b.cancelledAt || '')} · Estimated refund:{' '}
                            <span className="font-mono font-semibold tabular-nums">
                              {formatCurrency(b.estimatedRefund || 0)}
                            </span>{' '}
                            (fee {formatCurrency(b.cancellationFee || 0)})
                          </p>
                        )}

                        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                          <button
                            type="button"
                            onClick={() => setSelectedTicket(b)}
                            className="rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                          >
                            View / Print Ticket
                          </button>
                          {b.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => openCancelDialog(b)}
                              className="rounded-lg border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                            >
                              Cancel Ticket
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Cancel by PNR */}
            {tab === 'cancel' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                    Cancel Ticket by PNR
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Look up your PNR to review the cancellation policy and release reserved seats.
                  </p>
                </div>

                <form
                  onSubmit={handlePnrLookup}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row"
                >
                  <input
                    required
                    value={lookupPnr}
                    onChange={(e) => setLookupPnr(e.target.value)}
                    placeholder="Enter PNR (e.g. RR48201931)"
                    className="h-11 flex-1 rounded-lg border border-slate-300 px-4 font-mono text-sm uppercase text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="h-11 rounded-lg bg-[#102A43] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60"
                  >
                    {lookupLoading ? 'Searching…' : 'Lookup PNR'}
                  </button>
                </form>

                {lookupError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    {lookupError}
                  </div>
                )}

                {lookupResult && (
                  <div className="space-y-4">
                    <TicketCard booking={lookupResult.booking} showActions={true} />
                    {lookupResult.booking.status === 'Confirmed' ? (
                      <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="font-display text-base font-semibold text-[#102A43]">
                          Confirm cancellation
                        </h2>
                        {lookupResult.policy && (
                          <div className="mt-3 space-y-1 text-sm text-slate-600">
                            <p>{lookupResult.policy.tierLabel}</p>
                            <p className="font-mono text-xs tabular-nums">
                              Cancellation fee: {formatCurrency(lookupResult.policy.cancellationFee)} ·
                              Estimated refund: {formatCurrency(lookupResult.policy.estimatedRefund)}
                            </p>
                          </div>
                        )}
                        <p className="mt-2 text-xs text-slate-500">
                          Refund figures are calculated policy estimates only; no live payment
                          gateway transfer is performed.
                        </p>
                        <div className="mt-4">
                          <label className="mb-1 block text-xs font-medium text-slate-700">
                            Cancellation Reason
                          </label>
                          <input
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="e.g. Change of travel plans"
                            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={cancelling}
                          onClick={() => executeCancel(lookupResult.booking.pnr, cancelReason)}
                          className="mt-4 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                        >
                          {cancelling ? 'Cancelling…' : 'Cancel Booking & Release Seats'}
                        </button>
                      </div>
                    ) : (
                      <p className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600">
                        This booking is marked <strong>{lookupResult.booking.status}</strong> and
                        cannot be cancelled again.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Profile */}
            {tab === 'profile' && (
              <div className="max-w-xl space-y-6">
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                  My Profile
                </h1>
                <form
                  onSubmit={handleProfileSave}
                  className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Email Address
                    </label>
                    <input
                      disabled
                      value={user?.email || ''}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Full Name
                    </label>
                    <input
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Mobile Number
                    </label>
                    <input
                      required
                      value={profileMobile}
                      onChange={(e) => setProfileMobile(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      New Password (optional)
                    </label>
                    <input
                      type="password"
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Leave blank to keep current password"
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                  >
                    {savingProfile ? 'Saving…' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Ticket Viewer Modal */}
      {selectedTicket && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4 overflow-y-auto"
        >
          <div className="relative my-8 w-full max-w-3xl">
            <button
              type="button"
              onClick={() => setSelectedTicket(null)}
              aria-label="Close ticket preview"
              className="no-print absolute -top-10 right-0 inline-flex items-center gap-1 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#102A43]"
            >
              <X className="h-4 w-4" />
              Close
            </button>
            <TicketCard booking={selectedTicket} />
          </div>
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="font-display text-lg font-bold text-[#102A43]">
              Cancel Ticket · {cancelTarget.pnr}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {cancelTarget.trainName} on {formatDate(cancelTarget.journeyDate)}.
            </p>
            {cancelPolicy && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                <p className="font-medium">{cancelPolicy.tierLabel}</p>
                <p className="mt-1 font-mono tabular-nums">
                  Fee: {formatCurrency(cancelPolicy.cancellationFee)} · Estimated refund:{' '}
                  <strong>{formatCurrency(cancelPolicy.estimatedRefund)}</strong>
                </p>
              </div>
            )}
            <p className="mt-2 text-[11px] text-slate-500">
              Estimated refund only — no live payment gateway payout is executed.
            </p>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-slate-700">Reason</label>
              <input
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Optional cancellation reason"
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43]"
              >
                Keep Ticket
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => executeCancel(cancelTarget.pnr, cancelReason)}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {cancelling ? 'Cancelling…' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
