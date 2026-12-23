import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  TrainFront,
  Users,
  Ticket,
  User,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api, extractErrorMessage } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TicketCard } from '../components/TicketCard';
import type { AdminAnalytics, Booking, CoachClass, CoachCode, SafeUser, Train } from '../types';

type AdminTab = 'overview' | 'trains' | 'users' | 'bookings' | 'profile';

const DEFAULT_CLASSES: CoachClass[] = [
  { code: '1A', name: 'AC First Class (1A)', fare: 3600, totalSeats: 20, availableSeats: 20 },
  { code: '2A', name: 'AC 2 Tier (2A)', fare: 2200, totalSeats: 40, availableSeats: 40 },
  { code: '3A', name: 'AC 3 Tier (3A)', fare: 1500, totalSeats: 64, availableSeats: 64 },
  { code: 'SL', name: 'Sleeper (SL)', fare: 780, totalSeats: 72, availableSeats: 72 },
  { code: '2S', name: 'Second Sitting (2S)', fare: 460, totalSeats: 96, availableSeats: 96 },
];

export function AdminDashboard() {
  const { user, logout, updateProfile } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [trains, setTrains] = useState<Train[]>([]);
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [bkgPnr, setBkgPnr] = useState('');
  const [bkgStatus, setBkgStatus] = useState('');
  const [bkgDate, setBkgDate] = useState('');

  // Modals
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);
  const [trainToDelete, setTrainToDelete] = useState<Train | null>(null);
  const [editingTrain, setEditingTrain] = useState<Train | null>(null);
  const [trainModalOpen, setTrainModalOpen] = useState(false);

  // Train Form State
  const [tName, setTName] = useState('');
  const [tNumber, setTNumber] = useState('');
  const [tSource, setTSource] = useState('');
  const [tSourceCode, setTSourceCode] = useState('');
  const [tDest, setTDest] = useState('');
  const [tDestCode, setTDestCode] = useState('');
  const [tDep, setTDep] = useState('06:30');
  const [tArr, setTArr] = useState('14:45');
  const [tDuration, setTDuration] = useState('8h 15m');
  const [tDistance, setTDistance] = useState('520');
  const [tType, setTType] = useState('Superfast Express');
  const [tFeatured, setTFeatured] = useState(false);
  const [tActive, setTActive] = useState(true);
  const [tClasses, setTClasses] = useState<CoachClass[]>(structuredClone(DEFAULT_CLASSES));
  const [savingTrain, setSavingTrain] = useState(false);

  // Admin Profile
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileMobile, setProfileMobile] = useState(user?.mobile || '');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<AdminAnalytics>('/admin/analytics');
      setAnalytics(res.data);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load analytics.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const loadTrains = useCallback(async () => {
    try {
      const res = await api.get<{ trains: Train[] }>('/admin/trains');
      setTrains(res.data.trains || []);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load trains.'), 'error');
    }
  }, [notify]);

  const loadUsers = useCallback(
    async (q?: string) => {
      try {
        const res = await api.get<{ users: SafeUser[] }>(
          `/admin/users${q ? `?search=${encodeURIComponent(q)}` : ''}`
        );
        setUsers(res.data.users || []);
      } catch (err) {
        notify(extractErrorMessage(err, 'Unable to load users.'), 'error');
      }
    },
    [notify]
  );

  const loadBookings = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (bkgPnr.trim()) qs.set('pnr', bkgPnr.trim());
      if (bkgStatus) qs.set('status', bkgStatus);
      if (bkgDate) qs.set('date', bkgDate);
      const res = await api.get<{ bookings: Booking[] }>(`/admin/bookings?${qs.toString()}`);
      setBookings(res.data.bookings || []);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load bookings.'), 'error');
    }
  }, [bkgPnr, bkgStatus, bkgDate, notify]);

  useEffect(() => {
    if (tab === 'overview') loadAnalytics();
    if (tab === 'trains') loadTrains();
    if (tab === 'users') loadUsers(userSearch);
    if (tab === 'bookings') loadBookings();
  }, [tab, loadAnalytics, loadTrains, loadUsers, loadBookings, userSearch]);

  const openAddTrain = () => {
    setEditingTrain(null);
    setTName('');
    setTNumber('');
    setTSource('');
    setTSourceCode('');
    setTDest('');
    setTDestCode('');
    setTDep('06:30');
    setTArr('14:45');
    setTDuration('8h 15m');
    setTDistance('520');
    setTType('Superfast Express');
    setTFeatured(false);
    setTActive(true);
    setTClasses(structuredClone(DEFAULT_CLASSES));
    setTrainModalOpen(true);
  };

  const openEditTrain = (train: Train) => {
    setEditingTrain(train);
    setTName(train.trainName);
    setTNumber(train.trainNumber);
    setTSource(train.source);
    setTSourceCode(train.sourceCode);
    setTDest(train.destination);
    setTDestCode(train.destinationCode);
    setTDep(train.departureTime);
    setTArr(train.arrivalTime);
    setTDuration(train.duration);
    setTDistance(String(train.distanceKm));
    setTType(train.type);
    setTFeatured(train.featured);
    setTActive(train.active);
    setTClasses(train.classes.map((c) => ({ ...c })));
    setTrainModalOpen(true);
  };

  const updateClassRow = (code: CoachCode, field: 'fare' | 'totalSeats' | 'availableSeats', val: string) => {
    const num = Math.max(0, Math.floor(Number(val) || 0));
    setTClasses((prev) =>
      prev.map((c) => (c.code === code ? { ...c, [field]: num } : c))
    );
  };

  const handleSaveTrain = async (e: FormEvent) => {
    e.preventDefault();
    setSavingTrain(true);
    try {
      const payload = {
        trainName: tName,
        trainNumber: tNumber,
        source: tSource,
        sourceCode: tSourceCode.toUpperCase(),
        destination: tDest,
        destinationCode: tDestCode.toUpperCase(),
        departureTime: tDep,
        arrivalTime: tArr,
        duration: tDuration,
        distanceKm: Number(tDistance) || 100,
        type: tType,
        featured: tFeatured,
        active: tActive,
        classes: tClasses,
      };
      if (editingTrain) {
        await api.put(`/admin/trains/${editingTrain.id}`, payload);
        notify(`Updated train ${tNumber}.`, 'success');
      } else {
        await api.post('/admin/trains', payload);
        notify(`Added train ${tNumber} to the network.`, 'success');
      }
      setTrainModalOpen(false);
      await loadTrains();
      await loadAnalytics();
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to save train.'), 'error');
    } finally {
      setSavingTrain(false);
    }
  };

  const handleDeleteTrain = async () => {
    if (!trainToDelete) return;
    try {
      await api.delete(`/admin/trains/${trainToDelete.id}`);
      notify(`Deleted train ${trainToDelete.trainNumber}.`, 'success');
      setTrainToDelete(null);
      await loadTrains();
      await loadAnalytics();
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to delete train.'), 'error');
    }
  };

  const toggleUserActive = async (target: SafeUser) => {
    try {
      await api.patch(`/admin/users/${target.id}`, { active: !target.active });
      notify(
        `${target.name}'s account has been ${target.active ? 'suspended' : 'reactivated'}.`,
        'success'
      );
      await loadUsers(userSearch);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to update user status.'), 'error');
    }
  };

  const toggleUserRole = async (target: SafeUser) => {
    const nextRole = target.role === 'admin' ? 'customer' : 'admin';
    try {
      await api.patch(`/admin/users/${target.id}`, { role: nextRole });
      notify(`${target.name} is now assigned the ${nextRole} role.`, 'success');
      await loadUsers(userSearch);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to update user role.'), 'error');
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
      notify('Administrator profile updated.', 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to update profile.'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    notify('Signed out of administrator console.', 'info');
    navigate('/');
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'trains', label: 'Train Management', icon: TrainFront },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'bookings', label: 'Booking Management', icon: Ticket },
    { id: 'profile', label: 'Admin Profile', icon: User },
  ];

  return (
    <div className="min-h-[84vh] bg-[#F5F7FA]">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="no-print lg:col-span-3 xl:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="border-b border-slate-100 px-2 pb-4">
                <p className="text-[11px] font-semibold text-[#2563EB]">Admin Console</p>
                <p className="mt-0.5 truncate font-display text-sm font-semibold text-[#102A43]">
                  {user?.name}
                </p>
              </div>
              <nav className="mt-3 space-y-1" aria-label="Admin navigation">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors whitespace-nowrap ${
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
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-6 flex w-full items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 xl:col-span-10">
            {/* OVERVIEW */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                      Operations Overview
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                      Live network inventory, registered users, and booking performance.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('trains');
                      openAddTrain();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Plus className="h-4 w-4" />
                    Add New Train
                  </button>
                </div>

                {loading || !analytics ? (
                  <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
                      {[
                        { label: 'Registered Users', value: analytics.totalUsers },
                        { label: 'Total Trains', value: analytics.totalTrains },
                        { label: 'Total Bookings', value: analytics.totalBookings },
                        { label: 'Confirmed', value: analytics.confirmedBookings },
                        { label: 'Cancelled', value: analytics.cancelledBookings },
                        { label: 'Available Seats', value: analytics.totalAvailableSeats },
                      ].map((stat) => (
                        <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4">
                          <p className="text-[11px] font-medium text-slate-500">{stat.label}</p>
                          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#102A43]">
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                      {/* Bookings by Coach Class Chart */}
                      <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7">
                        <div className="flex items-baseline justify-between">
                          <h2 className="font-display text-base font-semibold text-[#102A43]">
                            Bookings by Coach Class
                          </h2>
                          <span className="font-mono text-xs tabular-nums text-slate-500">
                            Net revenue: {formatCurrency(analytics.totalRevenue)}
                          </span>
                        </div>
                        <div className="mt-5 h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.bookingsByClass} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                              <XAxis dataKey="coachClass" tick={{ fontSize: 12, fill: '#475569' }} />
                              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                              <Tooltip
                                formatter={(value: unknown) => [String(value), 'Bookings']}
                                contentStyle={{
                                  borderRadius: '8px',
                                  border: '1px solid #e2e8f0',
                                  fontSize: '12px',
                                }}
                              />
                              <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Popular Routes */}
                      <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5">
                        <h2 className="font-display text-base font-semibold text-[#102A43]">
                          Popular Routes
                        </h2>
                        {analytics.popularRoutes.length === 0 ? (
                          <p className="mt-6 text-sm text-slate-500">
                            Route rankings will populate as passengers place bookings.
                          </p>
                        ) : (
                          <ul className="mt-4 divide-y divide-slate-100 text-sm">
                            {analytics.popularRoutes.map((r) => (
                              <li key={r.route} className="flex items-center justify-between py-3">
                                <span className="font-mono font-medium text-[#102A43]">{r.route}</span>
                                <span className="text-xs tabular-nums text-slate-600">
                                  {r.bookings} bookings · {formatCurrency(r.revenue)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Train Availability Overview */}
                    <div className="rounded-xl border border-slate-200 bg-white">
                      <div className="border-b border-slate-100 px-6 py-4">
                        <h2 className="font-display text-base font-semibold text-[#102A43]">
                          Train Seat Availability Overview
                        </h2>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                            <tr>
                              <th className="px-6 py-3">Train</th>
                              <th className="px-6 py-3">Route</th>
                              <th className="px-6 py-3 text-right">Available</th>
                              <th className="px-6 py-3 text-right">Capacity</th>
                              <th className="px-6 py-3 text-right">Occupancy</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {analytics.trainAvailability.map((t) => (
                              <tr key={t.trainNumber} className="hover:bg-slate-50/60">
                                <td className="px-6 py-3">
                                  <span className="font-medium text-[#102A43]">{t.trainName}</span>
                                  <span className="ml-2 font-mono text-xs text-slate-400">
                                    {t.trainNumber}
                                  </span>
                                </td>
                                <td className="px-6 py-3 font-mono text-xs text-slate-600">
                                  {t.route}
                                </td>
                                <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-emerald-700">
                                  {t.availableSeats}
                                </td>
                                <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-slate-500">
                                  {t.totalSeats}
                                </td>
                                <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-[#102A43]">
                                  {t.occupancyPct}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Recent Bookings */}
                    <div className="rounded-xl border border-slate-200 bg-white">
                      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <h2 className="font-display text-base font-semibold text-[#102A43]">
                          Recent Bookings
                        </h2>
                        <button
                          type="button"
                          onClick={() => setTab('bookings')}
                          className="text-xs font-semibold text-[#2563EB]"
                        >
                          Manage all
                        </button>
                      </div>
                      {analytics.recentBookings.length === 0 ? (
                        <p className="px-6 py-8 text-sm text-slate-500">No bookings recorded yet.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                              <tr>
                                <th className="px-6 py-3">PNR</th>
                                <th className="px-6 py-3">Customer</th>
                                <th className="px-6 py-3">Train</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Fare</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {analytics.recentBookings.map((b) => (
                                <tr key={b.id}>
                                  <td className="px-6 py-3 font-mono text-xs font-semibold text-[#102A43]">
                                    {b.pnr}
                                  </td>
                                  <td className="px-6 py-3 text-xs text-slate-700">{b.userName}</td>
                                  <td className="px-6 py-3 text-xs text-slate-700">
                                    {b.trainName} ({b.coachClass})
                                  </td>
                                  <td
                                    className={`px-6 py-3 text-xs font-semibold ${
                                      b.status === 'Confirmed'
                                        ? 'text-emerald-700'
                                        : b.status === 'Cancelled'
                                          ? 'text-rose-700'
                                          : 'text-slate-600'
                                    }`}
                                  >
                                    {b.status}
                                  </td>
                                  <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-[#102A43]">
                                    {formatCurrency(b.totalFare)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TRAIN MANAGEMENT */}
            {tab === 'trains' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                      Train Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                      Add new routes, edit schedules and coach classes, or update seat availability.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddTrain}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Plus className="h-4 w-4" />
                    Add New Train
                  </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                        <tr>
                          <th className="px-5 py-3.5">Train</th>
                          <th className="px-5 py-3.5">Route &amp; Timing</th>
                          <th className="px-5 py-3.5">Base Fare</th>
                          <th className="px-5 py-3.5 text-right">Open Seats</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {trains.map((t) => {
                          const open = t.classes.reduce((s, c) => s + c.availableSeats, 0);
                          return (
                            <tr key={t.id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3.5">
                                <p className="font-medium text-[#102A43]">{t.trainName}</p>
                                <p className="font-mono text-xs text-slate-500">
                                  {t.trainNumber} · {t.type}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 text-xs text-slate-600">
                                <p>
                                  {t.sourceCode} → {t.destinationCode}
                                </p>
                                <p className="font-mono tabular-nums text-slate-500">
                                  {t.departureTime} – {t.arrivalTime} ({t.duration})
                                </p>
                              </td>
                              <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#102A43]">
                                {formatCurrency(t.baseFare)}
                              </td>
                              <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-emerald-700">
                                {open}
                              </td>
                              <td
                                className={`px-5 py-3.5 text-xs font-semibold ${
                                  t.active ? 'text-emerald-700' : 'text-slate-400'
                                }`}
                              >
                                {t.active ? 'Active' : 'Inactive'}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openEditTrain(t)}
                                    title="Edit train"
                                    className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setTrainToDelete(t)}
                                    title="Delete train"
                                    className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-rose-300 hover:text-rose-600"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* USER MANAGEMENT */}
            {tab === 'users' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                    User Management
                  </h1>
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, email, mobile…"
                    className="h-10 w-64 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                        <tr>
                          <th className="px-5 py-3.5">User</th>
                          <th className="px-5 py-3.5">Mobile</th>
                          <th className="px-5 py-3.5">Role</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5">Joined</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                              No users match your search.
                            </td>
                          </tr>
                        ) : (
                          users.map((u) => (
                            <tr key={u.id}>
                              <td className="px-5 py-3.5">
                                <p className="font-medium text-[#102A43]">{u.name}</p>
                                <p className="text-xs text-slate-500">{u.email}</p>
                              </td>
                              <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                                {u.mobile}
                              </td>
                              <td className="px-5 py-3.5 text-xs font-medium capitalize text-[#102A43]">
                                {u.role}
                              </td>
                              <td
                                className={`px-5 py-3.5 text-xs font-semibold ${
                                  u.active ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                {u.active ? 'Active' : 'Suspended'}
                              </td>
                              <td className="px-5 py-3.5 text-xs tabular-nums text-slate-500">
                                {formatDate(u.createdAt)}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                {u.id !== user?.id ? (
                                  <div className="inline-flex items-center gap-3 text-xs font-semibold">
                                    <button
                                      type="button"
                                      onClick={() => toggleUserRole(u)}
                                      className="text-[#2563EB] hover:text-[#1D4ED8]"
                                    >
                                      Make {u.role === 'admin' ? 'Customer' : 'Admin'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => toggleUserActive(u)}
                                      className={
                                        u.active
                                          ? 'text-rose-600 hover:text-rose-800'
                                          : 'text-emerald-700 hover:text-emerald-900'
                                      }
                                    >
                                      {u.active ? 'Suspend' : 'Activate'}
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">Current session</span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* BOOKING MANAGEMENT */}
            {tab === 'bookings' && (
              <div className="space-y-6">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                    Booking Management
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={bkgPnr}
                      onChange={(e) => setBkgPnr(e.target.value)}
                      placeholder="Search PNR"
                      className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-mono text-[#102A43]"
                    />
                    <input
                      type="date"
                      value={bkgDate}
                      onChange={(e) => setBkgDate(e.target.value)}
                      className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs tabular-nums text-[#102A43]"
                    />
                    <select
                      value={bkgStatus}
                      onChange={(e) => setBkgStatus(e.target.value)}
                      className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-[#102A43]"
                    >
                      <option value="">All statuses</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                        <tr>
                          <th className="px-5 py-3.5">PNR</th>
                          <th className="px-5 py-3.5">Passenger Account</th>
                          <th className="px-5 py-3.5">Train &amp; Class</th>
                          <th className="px-5 py-3.5">Journey Date</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Total Fare</th>
                          <th className="px-5 py-3.5 text-right">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bookings.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                              No bookings match these filters.
                            </td>
                          </tr>
                        ) : (
                          bookings.map((b) => (
                            <tr key={b.id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#102A43]">
                                {b.pnr}
                              </td>
                              <td className="px-5 py-3.5">
                                <p className="text-xs font-medium text-[#102A43]">{b.userName}</p>
                                <p className="text-[11px] text-slate-500">
                                  {b.passengers.length} pax · {b.userEmail}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 text-xs text-slate-700">
                                {b.trainName} ({b.coachClass})
                              </td>
                              <td className="px-5 py-3.5 text-xs tabular-nums text-slate-600">
                                {formatDate(b.journeyDate)}
                              </td>
                              <td
                                className={`px-5 py-3.5 text-xs font-semibold ${
                                  b.status === 'Confirmed'
                                    ? 'text-emerald-700'
                                    : b.status === 'Cancelled'
                                      ? 'text-rose-700'
                                      : 'text-slate-600'
                                }`}
                              >
                                {b.status}
                              </td>
                              <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#102A43]">
                                {formatCurrency(b.totalFare)}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedTicket(b)}
                                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ADMIN PROFILE */}
            {tab === 'profile' && (
              <div className="max-w-xl space-y-6">
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#102A43]">
                  Administrator Profile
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
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43]"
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
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums text-[#102A43]"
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
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
                  >
                    {savingProfile ? 'Saving…' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Add / Edit Train Modal */}
      {trainModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveTrain}
            className="my-8 w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-xl font-bold text-[#102A43]">
                {editingTrain ? `Edit Train ${editingTrain.trainNumber}` : 'Add New Train'}
              </h2>
              <button
                type="button"
                onClick={() => setTrainModalOpen(false)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">Train Name</label>
                <input
                  required
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Train Number</label>
                <input
                  required
                  value={tNumber}
                  onChange={(e) => setTNumber(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Source Station</label>
                <input
                  required
                  value={tSource}
                  onChange={(e) => setTSource(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Source Code</label>
                <input
                  required
                  maxLength={5}
                  value={tSourceCode}
                  onChange={(e) => setTSourceCode(e.target.value.toUpperCase())}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Train Type</label>
                <input
                  value={tType}
                  onChange={(e) => setTType(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Destination</label>
                <input
                  required
                  value={tDest}
                  onChange={(e) => setTDest(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Dest Code</label>
                <input
                  required
                  maxLength={5}
                  value={tDestCode}
                  onChange={(e) => setTDestCode(e.target.value.toUpperCase())}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Distance (km)</label>
                <input
                  type="number"
                  min={1}
                  value={tDistance}
                  onChange={(e) => setTDistance(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Departure</label>
                <input
                  required
                  value={tDep}
                  onChange={(e) => setTDep(e.target.value)}
                  placeholder="06:30"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Arrival</label>
                <input
                  required
                  value={tArr}
                  onChange={(e) => setTArr(e.target.value)}
                  placeholder="14:45"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Duration</label>
                <input
                  required
                  value={tDuration}
                  onChange={(e) => setTDuration(e.target.value)}
                  placeholder="8h 15m"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-6 text-xs font-medium text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={tActive}
                  onChange={(e) => setTActive(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Active in public search
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={tFeatured}
                  onChange={(e) => setTFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Feature on home page
              </label>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold text-[#102A43]">Coach Classes &amp; Seats</h3>
              <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Class</th>
                      <th className="px-3 py-2">Fare (INR)</th>
                      <th className="px-3 py-2">Total Seats</th>
                      <th className="px-3 py-2">Available Seats</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tClasses.map((c) => (
                      <tr key={c.code}>
                        <td className="px-3 py-2 font-medium text-[#102A43]">{c.name}</td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={c.fare}
                            onChange={(e) => updateClassRow(c.code, 'fare', e.target.value)}
                            className="h-8 w-24 rounded border border-slate-300 px-2 font-mono tabular-nums"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={1}
                            value={c.totalSeats}
                            onChange={(e) => updateClassRow(c.code, 'totalSeats', e.target.value)}
                            className="h-8 w-20 rounded border border-slate-300 px-2 font-mono tabular-nums"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            max={c.totalSeats}
                            value={c.availableSeats}
                            onChange={(e) => updateClassRow(c.code, 'availableSeats', e.target.value)}
                            className="h-8 w-20 rounded border border-slate-300 px-2 font-mono tabular-nums"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setTrainModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingTrain}
                className="rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {savingTrain ? 'Saving…' : editingTrain ? 'Save Changes' : 'Add Train'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Train Confirmation Modal */}
      {trainToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="font-display text-lg font-bold text-[#102A43]">Delete train?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Remove <strong>{trainToDelete.trainName}</strong> ({trainToDelete.trainNumber}) from
              the active railway directory?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setTrainToDelete(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTrain}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete Train
              </button>
            </div>
          </div>
        </div>
      )}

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
              className="no-print absolute -top-10 right-0 inline-flex items-center gap-1 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#102A43]"
            >
              <X className="h-4 w-4" />
              Close
            </button>
            <TicketCard booking={selectedTicket} />
          </div>
        </div>
      )}
    </div>
  );
}
