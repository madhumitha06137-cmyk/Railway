import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  X
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { api, extractErrorMessage } from "../lib/api";
import { formatCurrency, formatDate } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { TicketCard } from "../components/TicketCard";
const DEFAULT_CLASSES = [
  { code: "1A", name: "AC First Class (1A)", fare: 3600, totalSeats: 20, availableSeats: 20 },
  { code: "2A", name: "AC 2 Tier (2A)", fare: 2200, totalSeats: 40, availableSeats: 40 },
  { code: "3A", name: "AC 3 Tier (3A)", fare: 1500, totalSeats: 64, availableSeats: 64 },
  { code: "SL", name: "Sleeper (SL)", fare: 780, totalSeats: 72, availableSeats: 72 },
  { code: "2S", name: "Second Sitting (2S)", fare: 460, totalSeats: 96, availableSeats: 96 }
];
function AdminDashboard() {
  const { user, logout, updateProfile } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [analytics, setAnalytics] = useState(null);
  const [trains, setTrains] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState("");
  const [bkgPnr, setBkgPnr] = useState("");
  const [bkgStatus, setBkgStatus] = useState("");
  const [bkgDate, setBkgDate] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [trainToDelete, setTrainToDelete] = useState(null);
  const [editingTrain, setEditingTrain] = useState(null);
  const [trainModalOpen, setTrainModalOpen] = useState(false);
  const [tName, setTName] = useState("");
  const [tNumber, setTNumber] = useState("");
  const [tSource, setTSource] = useState("");
  const [tSourceCode, setTSourceCode] = useState("");
  const [tDest, setTDest] = useState("");
  const [tDestCode, setTDestCode] = useState("");
  const [tDep, setTDep] = useState("06:30");
  const [tArr, setTArr] = useState("14:45");
  const [tDuration, setTDuration] = useState("8h 15m");
  const [tDistance, setTDistance] = useState("520");
  const [tType, setTType] = useState("Superfast Express");
  const [tFeatured, setTFeatured] = useState(false);
  const [tActive, setTActive] = useState(true);
  const [tClasses, setTClasses] = useState(structuredClone(DEFAULT_CLASSES));
  const [savingTrain, setSavingTrain] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileMobile, setProfileMobile] = useState(user?.mobile || "");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/analytics");
      setAnalytics(res.data);
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to load analytics."), "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);
  const loadTrains = useCallback(async () => {
    try {
      const res = await api.get("/admin/trains");
      setTrains(res.data.trains || []);
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to load trains."), "error");
    }
  }, [notify]);
  const loadUsers = useCallback(
    async (q) => {
      try {
        const res = await api.get(
          `/admin/users${q ? `?search=${encodeURIComponent(q)}` : ""}`
        );
        setUsers(res.data.users || []);
      } catch (err) {
        notify(extractErrorMessage(err, "Unable to load users."), "error");
      }
    },
    [notify]
  );
  const loadBookings = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (bkgPnr.trim()) qs.set("pnr", bkgPnr.trim());
      if (bkgStatus) qs.set("status", bkgStatus);
      if (bkgDate) qs.set("date", bkgDate);
      const res = await api.get(`/admin/bookings?${qs.toString()}`);
      setBookings(res.data.bookings || []);
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to load bookings."), "error");
    }
  }, [bkgPnr, bkgStatus, bkgDate, notify]);
  useEffect(() => {
    if (tab === "overview") loadAnalytics();
    if (tab === "trains") loadTrains();
    if (tab === "users") loadUsers(userSearch);
    if (tab === "bookings") loadBookings();
  }, [tab, loadAnalytics, loadTrains, loadUsers, loadBookings, userSearch]);
  const openAddTrain = () => {
    setEditingTrain(null);
    setTName("");
    setTNumber("");
    setTSource("");
    setTSourceCode("");
    setTDest("");
    setTDestCode("");
    setTDep("06:30");
    setTArr("14:45");
    setTDuration("8h 15m");
    setTDistance("520");
    setTType("Superfast Express");
    setTFeatured(false);
    setTActive(true);
    setTClasses(structuredClone(DEFAULT_CLASSES));
    setTrainModalOpen(true);
  };
  const openEditTrain = (train) => {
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
  const updateClassRow = (code, field, val) => {
    const num = Math.max(0, Math.floor(Number(val) || 0));
    setTClasses(
      (prev) => prev.map((c) => c.code === code ? { ...c, [field]: num } : c)
    );
  };
  const handleSaveTrain = async (e) => {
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
        classes: tClasses
      };
      if (editingTrain) {
        await api.put(`/admin/trains/${editingTrain.id}`, payload);
        notify(`Updated train ${tNumber}.`, "success");
      } else {
        await api.post("/admin/trains", payload);
        notify(`Added train ${tNumber} to the network.`, "success");
      }
      setTrainModalOpen(false);
      await loadTrains();
      await loadAnalytics();
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to save train."), "error");
    } finally {
      setSavingTrain(false);
    }
  };
  const handleDeleteTrain = async () => {
    if (!trainToDelete) return;
    try {
      await api.delete(`/admin/trains/${trainToDelete.id}`);
      notify(`Deleted train ${trainToDelete.trainNumber}.`, "success");
      setTrainToDelete(null);
      await loadTrains();
      await loadAnalytics();
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to delete train."), "error");
    }
  };
  const toggleUserActive = async (target) => {
    try {
      await api.patch(`/admin/users/${target.id}`, { active: !target.active });
      notify(
        `${target.name}'s account has been ${target.active ? "suspended" : "reactivated"}.`,
        "success"
      );
      await loadUsers(userSearch);
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to update user status."), "error");
    }
  };
  const toggleUserRole = async (target) => {
    const nextRole = target.role === "admin" ? "customer" : "admin";
    try {
      await api.patch(`/admin/users/${target.id}`, { role: nextRole });
      notify(`${target.name} is now assigned the ${nextRole} role.`, "success");
      await loadUsers(userSearch);
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to update user role."), "error");
    }
  };
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name: profileName,
        mobile: profileMobile,
        newPassword: newPassword || void 0
      });
      setNewPassword("");
      notify("Administrator profile updated.", "success");
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to update profile."), "error");
    } finally {
      setSavingProfile(false);
    }
  };
  const handleLogout = () => {
    logout();
    notify("Signed out of administrator console.", "info");
    navigate("/");
  };
  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "trains", label: "Train Management", icon: TrainFront },
    { id: "users", label: "User Management", icon: Users },
    { id: "bookings", label: "Booking Management", icon: Ticket },
    { id: "profile", label: "Admin Profile", icon: User }
  ];
  return /* @__PURE__ */ jsxs("div", { className: "min-h-[84vh] bg-[#F5F7FA]", children: [
    /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-8 lg:grid-cols-12", children: [
      /* @__PURE__ */ jsx("aside", { className: "no-print lg:col-span-3 xl:col-span-2", children: /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "border-b border-slate-100 px-2 pb-4", children: [
          /* @__PURE__ */ jsx("p", { className: "text-[11px] font-semibold text-[#2563EB]", children: "Admin Console" }),
          /* @__PURE__ */ jsx("p", { className: "mt-0.5 truncate font-display text-sm font-semibold text-[#102A43]", children: user?.name })
        ] }),
        /* @__PURE__ */ jsx("nav", { className: "mt-3 space-y-1", "aria-label": "Admin navigation", children: navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => setTab(item.id),
              className: `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors whitespace-nowrap ${active ? "bg-[#102A43] text-white" : "text-slate-600 hover:bg-slate-100 hover:text-[#102A43]"}`,
              children: [
                /* @__PURE__ */ jsx(Icon, { className: "h-4 w-4 shrink-0" }),
                item.label
              ]
            },
            item.id
          );
        }) }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: handleLogout,
            className: "mt-6 flex w-full items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:text-rose-700",
            children: [
              /* @__PURE__ */ jsx(LogOut, { className: "h-4 w-4 shrink-0" }),
              "Sign Out"
            ]
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxs("main", { className: "lg:col-span-9 xl:col-span-10", children: [
        tab === "overview" && /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "Operations Overview" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Live network inventory, registered users, and booking performance." })
            ] }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  setTab("trains");
                  openAddTrain();
                },
                className: "inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]",
                children: [
                  /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
                  "Add New Train"
                ]
              }
            )
          ] }),
          loading || !analytics ? /* @__PURE__ */ jsx("div", { className: "h-64 animate-pulse rounded-xl border border-slate-200 bg-white" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6", children: [
              { label: "Registered Users", value: analytics.totalUsers },
              { label: "Total Trains", value: analytics.totalTrains },
              { label: "Total Bookings", value: analytics.totalBookings },
              { label: "Confirmed", value: analytics.confirmedBookings },
              { label: "Cancelled", value: analytics.cancelledBookings },
              { label: "Available Seats", value: analytics.totalAvailableSeats }
            ].map((stat) => /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-4", children: [
              /* @__PURE__ */ jsx("p", { className: "text-[11px] font-medium text-slate-500", children: stat.label }),
              /* @__PURE__ */ jsx("p", { className: "mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#102A43]", children: stat.value })
            ] }, stat.label)) }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-6 xl:grid-cols-12", children: [
              /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between", children: [
                  /* @__PURE__ */ jsx("h2", { className: "font-display text-base font-semibold text-[#102A43]", children: "Bookings by Coach Class" }),
                  /* @__PURE__ */ jsxs("span", { className: "font-mono text-xs tabular-nums text-slate-500", children: [
                    "Net revenue: ",
                    formatCurrency(analytics.totalRevenue)
                  ] })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "mt-5 h-64 w-full", children: /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: "100%", children: /* @__PURE__ */ jsxs(BarChart, { data: analytics.bookingsByClass, margin: { top: 8, right: 8, left: -16, bottom: 0 }, children: [
                  /* @__PURE__ */ jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#e2e8f0", vertical: false }),
                  /* @__PURE__ */ jsx(XAxis, { dataKey: "coachClass", tick: { fontSize: 12, fill: "#475569" } }),
                  /* @__PURE__ */ jsx(YAxis, { allowDecimals: false, tick: { fontSize: 12, fill: "#475569" } }),
                  /* @__PURE__ */ jsx(
                    Tooltip,
                    {
                      formatter: (value) => [String(value), "Bookings"],
                      contentStyle: {
                        borderRadius: "8px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px"
                      }
                    }
                  ),
                  /* @__PURE__ */ jsx(Bar, { dataKey: "count", fill: "#2563EB", radius: [6, 6, 0, 0] })
                ] }) }) })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5", children: [
                /* @__PURE__ */ jsx("h2", { className: "font-display text-base font-semibold text-[#102A43]", children: "Popular Routes" }),
                analytics.popularRoutes.length === 0 ? /* @__PURE__ */ jsx("p", { className: "mt-6 text-sm text-slate-500", children: "Route rankings will populate as passengers place bookings." }) : /* @__PURE__ */ jsx("ul", { className: "mt-4 divide-y divide-slate-100 text-sm", children: analytics.popularRoutes.map((r) => /* @__PURE__ */ jsxs("li", { className: "flex items-center justify-between py-3", children: [
                  /* @__PURE__ */ jsx("span", { className: "font-mono font-medium text-[#102A43]", children: r.route }),
                  /* @__PURE__ */ jsxs("span", { className: "text-xs tabular-nums text-slate-600", children: [
                    r.bookings,
                    " bookings \xB7 ",
                    formatCurrency(r.revenue)
                  ] })
                ] }, r.route)) })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white", children: [
              /* @__PURE__ */ jsx("div", { className: "border-b border-slate-100 px-6 py-4", children: /* @__PURE__ */ jsx("h2", { className: "font-display text-base font-semibold text-[#102A43]", children: "Train Seat Availability Overview" }) }),
              /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
                /* @__PURE__ */ jsx("thead", { className: "bg-slate-50 text-xs font-semibold text-slate-500", children: /* @__PURE__ */ jsxs("tr", { children: [
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Train" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Route" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3 text-right", children: "Available" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3 text-right", children: "Capacity" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3 text-right", children: "Occupancy" })
                ] }) }),
                /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: analytics.trainAvailability.map((t) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-50/60", children: [
                  /* @__PURE__ */ jsxs("td", { className: "px-6 py-3", children: [
                    /* @__PURE__ */ jsx("span", { className: "font-medium text-[#102A43]", children: t.trainName }),
                    /* @__PURE__ */ jsx("span", { className: "ml-2 font-mono text-xs text-slate-400", children: t.trainNumber })
                  ] }),
                  /* @__PURE__ */ jsx("td", { className: "px-6 py-3 font-mono text-xs text-slate-600", children: t.route }),
                  /* @__PURE__ */ jsx("td", { className: "px-6 py-3 text-right font-mono text-xs tabular-nums text-emerald-700", children: t.availableSeats }),
                  /* @__PURE__ */ jsx("td", { className: "px-6 py-3 text-right font-mono text-xs tabular-nums text-slate-500", children: t.totalSeats }),
                  /* @__PURE__ */ jsxs("td", { className: "px-6 py-3 text-right font-mono text-xs tabular-nums text-[#102A43]", children: [
                    t.occupancyPct,
                    "%"
                  ] })
                ] }, t.trainNumber)) })
              ] }) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between border-b border-slate-100 px-6 py-4", children: [
                /* @__PURE__ */ jsx("h2", { className: "font-display text-base font-semibold text-[#102A43]", children: "Recent Bookings" }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setTab("bookings"),
                    className: "text-xs font-semibold text-[#2563EB]",
                    children: "Manage all"
                  }
                )
              ] }),
              analytics.recentBookings.length === 0 ? /* @__PURE__ */ jsx("p", { className: "px-6 py-8 text-sm text-slate-500", children: "No bookings recorded yet." }) : /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
                /* @__PURE__ */ jsx("thead", { className: "bg-slate-50 text-xs font-semibold text-slate-500", children: /* @__PURE__ */ jsxs("tr", { children: [
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "PNR" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Customer" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Train" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Status" }),
                  /* @__PURE__ */ jsx("th", { className: "px-6 py-3 text-right", children: "Fare" })
                ] }) }),
                /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: analytics.recentBookings.map((b) => /* @__PURE__ */ jsxs("tr", { children: [
                  /* @__PURE__ */ jsx("td", { className: "px-6 py-3 font-mono text-xs font-semibold text-[#102A43]", children: b.pnr }),
                  /* @__PURE__ */ jsx("td", { className: "px-6 py-3 text-xs text-slate-700", children: b.userName }),
                  /* @__PURE__ */ jsxs("td", { className: "px-6 py-3 text-xs text-slate-700", children: [
                    b.trainName,
                    " (",
                    b.coachClass,
                    ")"
                  ] }),
                  /* @__PURE__ */ jsx(
                    "td",
                    {
                      className: `px-6 py-3 text-xs font-semibold ${b.status === "Confirmed" ? "text-emerald-700" : b.status === "Cancelled" ? "text-rose-700" : "text-slate-600"}`,
                      children: b.status
                    }
                  ),
                  /* @__PURE__ */ jsx("td", { className: "px-6 py-3 text-right font-mono text-xs tabular-nums text-[#102A43]", children: formatCurrency(b.totalFare) })
                ] }, b.id)) })
              ] }) })
            ] })
          ] })
        ] }),
        tab === "trains" && /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "Train Management" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Add new routes, edit schedules and coach classes, or update seat availability." })
            ] }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: openAddTrain,
                className: "inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]",
                children: [
                  /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
                  "Add New Train"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-xl border border-slate-200 bg-white", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
            /* @__PURE__ */ jsx("thead", { className: "bg-slate-50 text-xs font-semibold text-slate-500", children: /* @__PURE__ */ jsxs("tr", { children: [
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Train" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Route & Timing" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Base Fare" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Open Seats" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Status" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Actions" })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: trains.map((t) => {
              const open = t.classes.reduce((s, c) => s + c.availableSeats, 0);
              return /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-50/70", children: [
                /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5", children: [
                  /* @__PURE__ */ jsx("p", { className: "font-medium text-[#102A43]", children: t.trainName }),
                  /* @__PURE__ */ jsxs("p", { className: "font-mono text-xs text-slate-500", children: [
                    t.trainNumber,
                    " \xB7 ",
                    t.type
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5 text-xs text-slate-600", children: [
                  /* @__PURE__ */ jsxs("p", { children: [
                    t.sourceCode,
                    " \u2192 ",
                    t.destinationCode
                  ] }),
                  /* @__PURE__ */ jsxs("p", { className: "font-mono tabular-nums text-slate-500", children: [
                    t.departureTime,
                    " \u2013 ",
                    t.arrivalTime,
                    " (",
                    t.duration,
                    ")"
                  ] })
                ] }),
                /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 font-mono text-xs tabular-nums text-[#102A43]", children: formatCurrency(t.baseFare) }),
                /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right font-mono text-xs tabular-nums text-emerald-700", children: open }),
                /* @__PURE__ */ jsx(
                  "td",
                  {
                    className: `px-5 py-3.5 text-xs font-semibold ${t.active ? "text-emerald-700" : "text-slate-400"}`,
                    children: t.active ? "Active" : "Inactive"
                  }
                ),
                /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right", children: /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => openEditTrain(t),
                      title: "Edit train",
                      className: "rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]",
                      children: /* @__PURE__ */ jsx(Pencil, { className: "h-3.5 w-3.5" })
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setTrainToDelete(t),
                      title: "Delete train",
                      className: "rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-rose-300 hover:text-rose-600",
                      children: /* @__PURE__ */ jsx(Trash2, { className: "h-3.5 w-3.5" })
                    }
                  )
                ] }) })
              ] }, t.id);
            }) })
          ] }) }) })
        ] }),
        tab === "users" && /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "User Management" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                value: userSearch,
                onChange: (e) => setUserSearch(e.target.value),
                placeholder: "Search name, email, mobile\u2026",
                className: "h-10 w-64 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
              }
            )
          ] }),
          /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-xl border border-slate-200 bg-white", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
            /* @__PURE__ */ jsx("thead", { className: "bg-slate-50 text-xs font-semibold text-slate-500", children: /* @__PURE__ */ jsxs("tr", { children: [
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "User" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Mobile" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Role" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Status" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Joined" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Actions" })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: users.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", { colSpan: 6, className: "px-5 py-10 text-center text-sm text-slate-500", children: "No users match your search." }) }) : users.map((u) => /* @__PURE__ */ jsxs("tr", { children: [
              /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5", children: [
                /* @__PURE__ */ jsx("p", { className: "font-medium text-[#102A43]", children: u.name }),
                /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500", children: u.email })
              ] }),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600", children: u.mobile }),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-xs font-medium capitalize text-[#102A43]", children: u.role }),
              /* @__PURE__ */ jsx(
                "td",
                {
                  className: `px-5 py-3.5 text-xs font-semibold ${u.active ? "text-emerald-700" : "text-rose-700"}`,
                  children: u.active ? "Active" : "Suspended"
                }
              ),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-xs tabular-nums text-slate-500", children: formatDate(u.createdAt) }),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right", children: u.id !== user?.id ? /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-3 text-xs font-semibold", children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => toggleUserRole(u),
                    className: "text-[#2563EB] hover:text-[#1D4ED8]",
                    children: [
                      "Make ",
                      u.role === "admin" ? "Customer" : "Admin"
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => toggleUserActive(u),
                    className: u.active ? "text-rose-600 hover:text-rose-800" : "text-emerald-700 hover:text-emerald-900",
                    children: u.active ? "Suspend" : "Activate"
                  }
                )
              ] }) : /* @__PURE__ */ jsx("span", { className: "text-xs text-slate-400", children: "Current session" }) })
            ] }, u.id)) })
          ] }) }) })
        ] }),
        tab === "bookings" && /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center", children: [
            /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "Booking Management" }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  value: bkgPnr,
                  onChange: (e) => setBkgPnr(e.target.value),
                  placeholder: "Search PNR",
                  className: "h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-mono text-[#102A43]"
                }
              ),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "date",
                  value: bkgDate,
                  onChange: (e) => setBkgDate(e.target.value),
                  className: "h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs tabular-nums text-[#102A43]"
                }
              ),
              /* @__PURE__ */ jsxs(
                "select",
                {
                  value: bkgStatus,
                  onChange: (e) => setBkgStatus(e.target.value),
                  className: "h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-[#102A43]",
                  children: [
                    /* @__PURE__ */ jsx("option", { value: "", children: "All statuses" }),
                    /* @__PURE__ */ jsx("option", { value: "Confirmed", children: "Confirmed" }),
                    /* @__PURE__ */ jsx("option", { value: "Completed", children: "Completed" }),
                    /* @__PURE__ */ jsx("option", { value: "Cancelled", children: "Cancelled" })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-xl border border-slate-200 bg-white", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
            /* @__PURE__ */ jsx("thead", { className: "bg-slate-50 text-xs font-semibold text-slate-500", children: /* @__PURE__ */ jsxs("tr", { children: [
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "PNR" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Passenger Account" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Train & Class" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Journey Date" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Status" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Total Fare" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Details" })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: bookings.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", { colSpan: 7, className: "px-5 py-10 text-center text-sm text-slate-500", children: "No bookings match these filters." }) }) : bookings.map((b) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-50/70", children: [
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 font-mono text-xs font-semibold text-[#102A43]", children: b.pnr }),
              /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5", children: [
                /* @__PURE__ */ jsx("p", { className: "text-xs font-medium text-[#102A43]", children: b.userName }),
                /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-slate-500", children: [
                  b.passengers.length,
                  " pax \xB7 ",
                  b.userEmail
                ] })
              ] }),
              /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5 text-xs text-slate-700", children: [
                b.trainName,
                " (",
                b.coachClass,
                ")"
              ] }),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-xs tabular-nums text-slate-600", children: formatDate(b.journeyDate) }),
              /* @__PURE__ */ jsx(
                "td",
                {
                  className: `px-5 py-3.5 text-xs font-semibold ${b.status === "Confirmed" ? "text-emerald-700" : b.status === "Cancelled" ? "text-rose-700" : "text-slate-600"}`,
                  children: b.status
                }
              ),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#102A43]", children: formatCurrency(b.totalFare) }),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right", children: /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedTicket(b),
                  className: "text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]",
                  children: "View"
                }
              ) })
            ] }, b.id)) })
          ] }) }) })
        ] }),
        tab === "profile" && /* @__PURE__ */ jsxs("div", { className: "max-w-xl space-y-6", children: [
          /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "Administrator Profile" }),
          /* @__PURE__ */ jsxs(
            "form",
            {
              onSubmit: handleProfileSave,
              className: "space-y-4 rounded-xl border border-slate-200 bg-white p-6",
              children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Email Address" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      disabled: true,
                      value: user?.email || "",
                      className: "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Full Name" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: profileName,
                      onChange: (e) => setProfileName(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43]"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Mobile Number" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: profileMobile,
                      onChange: (e) => setProfileMobile(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums text-[#102A43]"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "New Password (optional)" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "password",
                      minLength: 6,
                      value: newPassword,
                      onChange: (e) => setNewPassword(e.target.value),
                      placeholder: "Leave blank to keep current password",
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43]"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "submit",
                    disabled: savingProfile,
                    className: "rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60",
                    children: savingProfile ? "Saving\u2026" : "Save Changes"
                  }
                )
              ]
            }
          )
        ] })
      ] })
    ] }) }),
    trainModalOpen && /* @__PURE__ */ jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        className: "fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4 overflow-y-auto",
        children: /* @__PURE__ */ jsxs(
          "form",
          {
            onSubmit: handleSaveTrain,
            className: "my-8 w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between border-b border-slate-100 pb-4", children: [
                /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-bold text-[#102A43]", children: editingTrain ? `Edit Train ${editingTrain.trainNumber}` : "Add New Train" }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setTrainModalOpen(false),
                    "aria-label": "Close modal",
                    className: "text-slate-400 hover:text-slate-700",
                    children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3", children: [
                /* @__PURE__ */ jsxs("div", { className: "sm:col-span-2", children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Train Name" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: tName,
                      onChange: (e) => setTName(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Train Number" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: tNumber,
                      onChange: (e) => setTNumber(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Source Station" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: tSource,
                      onChange: (e) => setTSource(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Source Code" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      maxLength: 5,
                      value: tSourceCode,
                      onChange: (e) => setTSourceCode(e.target.value.toUpperCase()),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm uppercase"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Train Type" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      value: tType,
                      onChange: (e) => setTType(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Destination" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: tDest,
                      onChange: (e) => setTDest(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Dest Code" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      maxLength: 5,
                      value: tDestCode,
                      onChange: (e) => setTDestCode(e.target.value.toUpperCase()),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm uppercase"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Distance (km)" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "number",
                      min: 1,
                      value: tDistance,
                      onChange: (e) => setTDistance(e.target.value),
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Departure" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: tDep,
                      onChange: (e) => setTDep(e.target.value),
                      placeholder: "06:30",
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Arrival" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: tArr,
                      onChange: (e) => setTArr(e.target.value),
                      placeholder: "14:45",
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Duration" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: tDuration,
                      onChange: (e) => setTDuration(e.target.value),
                      placeholder: "8h 15m",
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-5 flex flex-wrap gap-6 text-xs font-medium text-slate-700", children: [
                /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: tActive,
                      onChange: (e) => setTActive(e.target.checked),
                      className: "h-4 w-4 accent-[#2563EB]"
                    }
                  ),
                  "Active in public search"
                ] }),
                /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: tFeatured,
                      onChange: (e) => setTFeatured(e.target.checked),
                      className: "h-4 w-4 accent-[#2563EB]"
                    }
                  ),
                  "Feature on home page"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-6", children: [
                /* @__PURE__ */ jsx("h3", { className: "text-xs font-semibold text-[#102A43]", children: "Coach Classes & Seats" }),
                /* @__PURE__ */ jsx("div", { className: "mt-2 overflow-x-auto rounded-lg border border-slate-200", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-xs", children: [
                  /* @__PURE__ */ jsx("thead", { className: "bg-slate-50 text-slate-600", children: /* @__PURE__ */ jsxs("tr", { children: [
                    /* @__PURE__ */ jsx("th", { className: "px-3 py-2", children: "Class" }),
                    /* @__PURE__ */ jsx("th", { className: "px-3 py-2", children: "Fare (INR)" }),
                    /* @__PURE__ */ jsx("th", { className: "px-3 py-2", children: "Total Seats" }),
                    /* @__PURE__ */ jsx("th", { className: "px-3 py-2", children: "Available Seats" })
                  ] }) }),
                  /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: tClasses.map((c) => /* @__PURE__ */ jsxs("tr", { children: [
                    /* @__PURE__ */ jsx("td", { className: "px-3 py-2 font-medium text-[#102A43]", children: c.name }),
                    /* @__PURE__ */ jsx("td", { className: "px-3 py-2", children: /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "number",
                        min: 0,
                        value: c.fare,
                        onChange: (e) => updateClassRow(c.code, "fare", e.target.value),
                        className: "h-8 w-24 rounded border border-slate-300 px-2 font-mono tabular-nums"
                      }
                    ) }),
                    /* @__PURE__ */ jsx("td", { className: "px-3 py-2", children: /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "number",
                        min: 1,
                        value: c.totalSeats,
                        onChange: (e) => updateClassRow(c.code, "totalSeats", e.target.value),
                        className: "h-8 w-20 rounded border border-slate-300 px-2 font-mono tabular-nums"
                      }
                    ) }),
                    /* @__PURE__ */ jsx("td", { className: "px-3 py-2", children: /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "number",
                        min: 0,
                        max: c.totalSeats,
                        value: c.availableSeats,
                        onChange: (e) => updateClassRow(c.code, "availableSeats", e.target.value),
                        className: "h-8 w-20 rounded border border-slate-300 px-2 font-mono tabular-nums"
                      }
                    ) })
                  ] }, c.code)) })
                ] }) })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setTrainModalOpen(false),
                    className: "rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43]",
                    children: "Cancel"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "submit",
                    disabled: savingTrain,
                    className: "rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60",
                    children: savingTrain ? "Saving\u2026" : editingTrain ? "Save Changes" : "Add Train"
                  }
                )
              ] })
            ]
          }
        )
      }
    ),
    trainToDelete && /* @__PURE__ */ jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        className: "fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4",
        children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-lg font-bold text-[#102A43]", children: "Delete train?" }),
          /* @__PURE__ */ jsxs("p", { className: "mt-2 text-sm text-slate-600", children: [
            "Remove ",
            /* @__PURE__ */ jsx("strong", { children: trainToDelete.trainName }),
            " (",
            trainToDelete.trainNumber,
            ") from the active railway directory?"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6 flex justify-end gap-3", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setTrainToDelete(null),
                className: "rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43]",
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: handleDeleteTrain,
                className: "rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700",
                children: "Delete Train"
              }
            )
          ] })
        ] })
      }
    ),
    selectedTicket && /* @__PURE__ */ jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        className: "fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4 overflow-y-auto",
        children: /* @__PURE__ */ jsxs("div", { className: "relative my-8 w-full max-w-3xl", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => setSelectedTicket(null),
              className: "no-print absolute -top-10 right-0 inline-flex items-center gap-1 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#102A43]",
              children: [
                /* @__PURE__ */ jsx(X, { className: "h-4 w-4" }),
                "Close"
              ]
            }
          ),
          /* @__PURE__ */ jsx(TicketCard, { booking: selectedTicket })
        ] })
      }
    )
  ] });
}
export {
  AdminDashboard
};
