import { jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Search,
  User,
  LogOut,
  X,
  XCircle
} from "lucide-react";
import { api, extractErrorMessage } from "../lib/api";
import { formatCurrency, formatDate } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { TicketCard } from "../components/TicketCard";
function CustomerDashboard({ initialTab = "overview" }) {
  const { user, logout, updateProfile } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState(initialTab);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [pnrQuery, setPnrQuery] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelPolicy, setCancelPolicy] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [lookupPnr, setLookupPnr] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupResult, setLookupResult] = useState(null);
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileMobile, setProfileMobile] = useState(user?.mobile || "");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  useEffect(() => {
    setProfileName(user?.name || "");
    setProfileMobile(user?.mobile || "");
  }, [user]);
  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/bookings/my");
      setBookings(res.data.bookings || []);
    } catch {
      notify("Unable to load your bookings.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);
  useEffect(() => {
    loadBookings();
  }, [loadBookings]);
  const stats = {
    total: bookings.length,
    upcoming: bookings.filter((b) => b.status === "Confirmed").length,
    completed: bookings.filter((b) => b.status === "Completed").length,
    cancelled: bookings.filter((b) => b.status === "Cancelled").length
  };
  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== "All" && b.status !== statusFilter) return false;
    if (pnrQuery.trim() && !b.pnr.toLowerCase().includes(pnrQuery.trim().toLowerCase())) {
      return false;
    }
    return true;
  });
  const openCancelDialog = async (booking) => {
    setCancelTarget(booking);
    setCancelReason("");
    setCancelPolicy(null);
    try {
      const res = await api.get(
        `/bookings/pnr/${encodeURIComponent(booking.pnr)}`
      );
      setCancelPolicy(res.data.cancellationPolicy);
    } catch {
      setCancelPolicy(null);
    }
  };
  const executeCancel = async (pnr, reason) => {
    setCancelling(true);
    try {
      const res = await api.post(
        `/bookings/pnr/${encodeURIComponent(pnr)}/cancel`,
        { reason: reason.trim() || "Passenger requested cancellation" }
      );
      notify(`Ticket ${pnr} cancelled and seats restored.`, "success");
      setCancelTarget(null);
      setLookupResult(
        (prev) => prev && prev.booking.pnr === pnr ? { booking: res.data.booking, policy: null } : prev
      );
      await loadBookings();
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to cancel booking."), "error");
    } finally {
      setCancelling(false);
    }
  };
  const handlePnrLookup = async (e) => {
    e.preventDefault();
    if (!lookupPnr.trim()) return;
    setLookupError("");
    setLookupLoading(true);
    setLookupResult(null);
    try {
      const res = await api.get(
        `/bookings/pnr/${encodeURIComponent(lookupPnr.trim().toUpperCase())}`
      );
      setLookupResult({
        booking: res.data.booking,
        policy: res.data.cancellationPolicy
      });
    } catch (err) {
      setLookupError(extractErrorMessage(err, "No booking found for that PNR."));
    } finally {
      setLookupLoading(false);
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
      notify("Your profile has been updated.", "success");
    } catch (err) {
      notify(extractErrorMessage(err, "Unable to update profile."), "error");
    } finally {
      setSavingProfile(false);
    }
  };
  const handleLogout = () => {
    logout();
    notify("You have been signed out.", "info");
    navigate("/");
  };
  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "bookings", label: "My Bookings", icon: Ticket },
    { id: "cancel", label: "Cancel Ticket", icon: XCircle },
    { id: "profile", label: "My Profile", icon: User }
  ];
  return /* @__PURE__ */ jsxs("div", { className: "min-h-[82vh] bg-[#F5F7FA]", children: [
    /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-8 lg:grid-cols-12", children: [
      /* @__PURE__ */ jsx("aside", { className: "no-print lg:col-span-3", children: /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-5", children: [
        /* @__PURE__ */ jsxs("div", { className: "border-b border-slate-100 pb-4", children: [
          /* @__PURE__ */ jsx("p", { className: "font-display text-base font-semibold text-[#102A43]", children: user?.name }),
          /* @__PURE__ */ jsx("p", { className: "truncate text-xs text-slate-500", children: user?.email })
        ] }),
        /* @__PURE__ */ jsxs("nav", { className: "mt-4 space-y-1", "aria-label": "Customer dashboard", children: [
          navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setTab(item.id),
                className: `flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${active ? "bg-[#102A43] text-white" : "text-slate-600 hover:bg-slate-100 hover:text-[#102A43]"}`,
                children: [
                  /* @__PURE__ */ jsx(Icon, { className: "h-4 w-4 shrink-0" }),
                  item.label
                ]
              },
              item.id
            );
          }),
          /* @__PURE__ */ jsxs(
            Link,
            {
              to: "/trains",
              className: "flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#102A43]",
              children: [
                /* @__PURE__ */ jsx(Search, { className: "h-4 w-4 shrink-0" }),
                "Search Trains"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: handleLogout,
            className: "mt-6 flex w-full items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-rose-200 hover:text-rose-700",
            children: [
              /* @__PURE__ */ jsx(LogOut, { className: "h-4 w-4 shrink-0" }),
              "Sign Out"
            ]
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxs("main", { className: "lg:col-span-9", children: [
        tab === "overview" && /* @__PURE__ */ jsxs("div", { className: "space-y-8", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: [
                "Welcome back, ",
                user?.name?.split(" ")[0]
              ] }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Track upcoming journeys, view PNR records, and download printable e-tickets." })
            ] }),
            /* @__PURE__ */ jsx(
              Link,
              {
                to: "/trains",
                className: "rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]",
                children: "Book New Journey"
              }
            )
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-4 sm:grid-cols-4", children: [
            { label: "Total Bookings", value: stats.total },
            { label: "Upcoming Journeys", value: stats.upcoming },
            { label: "Completed Journeys", value: stats.completed },
            { label: "Cancelled Tickets", value: stats.cancelled }
          ].map((kpi) => /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-5", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-medium text-slate-500", children: kpi.label }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 font-mono text-3xl font-bold tabular-nums text-[#102A43]", children: kpi.value })
          ] }, kpi.label)) }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between border-b border-slate-100 px-6 py-4", children: [
              /* @__PURE__ */ jsx("h2", { className: "font-display text-base font-semibold text-[#102A43]", children: "Recent Bookings" }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setTab("bookings"),
                  className: "text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]",
                  children: "View all"
                }
              )
            ] }),
            loading ? /* @__PURE__ */ jsx("div", { className: "p-6 text-sm text-slate-500", children: "Loading bookings\u2026" }) : bookings.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "px-6 py-12 text-center", children: [
              /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-600", children: "You have not booked any journeys yet." }),
              /* @__PURE__ */ jsx(
                Link,
                {
                  to: "/trains",
                  className: "mt-4 inline-flex rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white",
                  children: "Find Trains"
                }
              )
            ] }) : /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
              /* @__PURE__ */ jsx("thead", { className: "bg-slate-50 text-xs font-semibold text-slate-500", children: /* @__PURE__ */ jsxs("tr", { children: [
                /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "PNR" }),
                /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Train & Route" }),
                /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Date" }),
                /* @__PURE__ */ jsx("th", { className: "px-6 py-3", children: "Status" }),
                /* @__PURE__ */ jsx("th", { className: "px-6 py-3 text-right", children: "Fare" }),
                /* @__PURE__ */ jsx("th", { className: "px-6 py-3 text-right", children: "Ticket" })
              ] }) }),
              /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: bookings.slice(0, 5).map((b) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-50/70", children: [
                /* @__PURE__ */ jsx("td", { className: "px-6 py-3.5 font-mono text-xs font-semibold tabular-nums text-[#102A43]", children: b.pnr }),
                /* @__PURE__ */ jsxs("td", { className: "px-6 py-3.5", children: [
                  /* @__PURE__ */ jsx("p", { className: "font-medium text-[#102A43]", children: b.trainName }),
                  /* @__PURE__ */ jsxs("p", { className: "text-xs text-slate-500", children: [
                    b.sourceCode,
                    " \u2192 ",
                    b.destinationCode,
                    " \xB7 ",
                    b.coachClass
                  ] })
                ] }),
                /* @__PURE__ */ jsx("td", { className: "px-6 py-3.5 text-xs tabular-nums text-slate-600", children: formatDate(b.journeyDate) }),
                /* @__PURE__ */ jsx(
                  "td",
                  {
                    className: `px-6 py-3.5 text-xs font-semibold ${b.status === "Confirmed" ? "text-emerald-700" : b.status === "Cancelled" ? "text-rose-700" : "text-slate-600"}`,
                    children: b.status
                  }
                ),
                /* @__PURE__ */ jsx("td", { className: "px-6 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#102A43]", children: formatCurrency(b.totalFare) }),
                /* @__PURE__ */ jsx("td", { className: "px-6 py-3.5 text-right", children: /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setSelectedTicket(b),
                    className: "text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]",
                    children: "Open"
                  }
                ) })
              ] }, b.id)) })
            ] }) })
          ] })
        ] }),
        tab === "bookings" && /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center", children: [
            /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "My Bookings & History" }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "text",
                  value: pnrQuery,
                  onChange: (e) => setPnrQuery(e.target.value),
                  placeholder: "Filter by PNR",
                  className: "h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                }
              ),
              /* @__PURE__ */ jsx("div", { className: "flex rounded-lg bg-slate-200/70 p-1", children: ["All", "Confirmed", "Completed", "Cancelled"].map((st) => /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setStatusFilter(st),
                  className: `rounded-md px-2.5 py-1 text-xs font-medium ${statusFilter === st ? "bg-white text-[#102A43] shadow-sm" : "text-slate-600 hover:text-[#102A43]"}`,
                  children: st
                },
                st
              )) })
            ] })
          ] }),
          loading ? /* @__PURE__ */ jsx("div", { className: "h-40 animate-pulse rounded-xl border border-slate-200 bg-white" }) : filteredBookings.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white px-6 py-14 text-center", children: [
            /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-600", children: "No bookings match your current filter." }),
            /* @__PURE__ */ jsx(
              Link,
              {
                to: "/trains",
                className: "mt-4 inline-flex rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white",
                children: "Search Trains"
              }
            )
          ] }) : /* @__PURE__ */ jsx("div", { className: "space-y-4", children: filteredBookings.map((b) => /* @__PURE__ */ jsxs("article", { className: "rounded-xl border border-slate-200 bg-white p-6", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline gap-x-3 gap-y-1", children: [
                  /* @__PURE__ */ jsx("h2", { className: "font-display text-lg font-semibold text-[#102A43]", children: b.trainName }),
                  /* @__PURE__ */ jsxs("span", { className: "font-mono text-xs tabular-nums text-slate-500", children: [
                    b.trainNumber,
                    " \xB7 PNR ",
                    b.pnr
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("p", { className: "mt-1 text-xs text-slate-600", children: [
                  b.source,
                  " (",
                  b.sourceCode,
                  ") \u2192 ",
                  b.destination,
                  " (",
                  b.destinationCode,
                  ") \xB7",
                  " ",
                  formatDate(b.journeyDate),
                  " \xB7 ",
                  b.coachClassName
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: `text-xs font-semibold ${b.status === "Confirmed" ? "text-emerald-700" : b.status === "Cancelled" ? "text-rose-700" : "text-slate-600"}`,
                  children: b.status
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "text-slate-500", children: "Passengers" }),
                /* @__PURE__ */ jsx("p", { className: "mt-1 font-medium text-[#102A43]", children: b.passengers.map((p) => p.fullName).join(", ") })
              ] }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "text-slate-500", children: "Seats Allocated" }),
                /* @__PURE__ */ jsx("p", { className: "mt-1 font-mono font-medium text-[#102A43]", children: b.seatNumbers.join(", ") })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "sm:text-right", children: [
                /* @__PURE__ */ jsx("p", { className: "text-slate-500", children: "Total Fare" }),
                /* @__PURE__ */ jsx("p", { className: "mt-1 font-mono text-sm font-bold tabular-nums text-[#102A43]", children: formatCurrency(b.totalFare) })
              ] })
            ] }),
            b.status === "Cancelled" && /* @__PURE__ */ jsxs("p", { className: "mt-3 text-xs text-rose-700", children: [
              "Cancelled on ",
              formatDate(b.cancelledAt || ""),
              " \xB7 Estimated refund:",
              " ",
              /* @__PURE__ */ jsx("span", { className: "font-mono font-semibold tabular-nums", children: formatCurrency(b.estimatedRefund || 0) }),
              " ",
              "(fee ",
              formatCurrency(b.cancellationFee || 0),
              ")"
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedTicket(b),
                  className: "rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]",
                  children: "View / Print Ticket"
                }
              ),
              b.status === "Confirmed" && /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => openCancelDialog(b),
                  className: "rounded-lg border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50",
                  children: "Cancel Ticket"
                }
              )
            ] })
          ] }, b.id)) })
        ] }),
        tab === "cancel" && /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "Cancel Ticket by PNR" }),
            /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Look up your PNR to review the cancellation policy and release reserved seats." })
          ] }),
          /* @__PURE__ */ jsxs(
            "form",
            {
              onSubmit: handlePnrLookup,
              className: "flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row",
              children: [
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    required: true,
                    value: lookupPnr,
                    onChange: (e) => setLookupPnr(e.target.value),
                    placeholder: "Enter PNR (e.g. RR48201931)",
                    className: "h-11 flex-1 rounded-lg border border-slate-300 px-4 font-mono text-sm uppercase text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "submit",
                    disabled: lookupLoading,
                    className: "h-11 rounded-lg bg-[#102A43] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60",
                    children: lookupLoading ? "Searching\u2026" : "Lookup PNR"
                  }
                )
              ]
            }
          ),
          lookupError && /* @__PURE__ */ jsx("div", { className: "rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800", children: lookupError }),
          lookupResult && /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsx(TicketCard, { booking: lookupResult.booking, showActions: true }),
            lookupResult.booking.status === "Confirmed" ? /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-6", children: [
              /* @__PURE__ */ jsx("h2", { className: "font-display text-base font-semibold text-[#102A43]", children: "Confirm cancellation" }),
              lookupResult.policy && /* @__PURE__ */ jsxs("div", { className: "mt-3 space-y-1 text-sm text-slate-600", children: [
                /* @__PURE__ */ jsx("p", { children: lookupResult.policy.tierLabel }),
                /* @__PURE__ */ jsxs("p", { className: "font-mono text-xs tabular-nums", children: [
                  "Cancellation fee: ",
                  formatCurrency(lookupResult.policy.cancellationFee),
                  " \xB7 Estimated refund: ",
                  formatCurrency(lookupResult.policy.estimatedRefund)
                ] })
              ] }),
              /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-slate-500", children: "Refund figures are calculated policy estimates only; no live payment gateway transfer is performed." }),
              /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
                /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Cancellation Reason" }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    value: cancelReason,
                    onChange: (e) => setCancelReason(e.target.value),
                    placeholder: "e.g. Change of travel plans",
                    className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#2563EB] focus:outline-none"
                  }
                )
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  disabled: cancelling,
                  onClick: () => executeCancel(lookupResult.booking.pnr, cancelReason),
                  className: "mt-4 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60",
                  children: cancelling ? "Cancelling\u2026" : "Cancel Booking & Release Seats"
                }
              )
            ] }) : /* @__PURE__ */ jsxs("p", { className: "rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600", children: [
              "This booking is marked ",
              /* @__PURE__ */ jsx("strong", { children: lookupResult.booking.status }),
              " and cannot be cancelled again."
            ] })
          ] })
        ] }),
        tab === "profile" && /* @__PURE__ */ jsxs("div", { className: "max-w-xl space-y-6", children: [
          /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "My Profile" }),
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
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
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
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none"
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
                      className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "submit",
                    disabled: savingProfile,
                    className: "rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60",
                    children: savingProfile ? "Saving\u2026" : "Save Changes"
                  }
                )
              ]
            }
          )
        ] })
      ] })
    ] }) }),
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
              "aria-label": "Close ticket preview",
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
    ),
    cancelTarget && /* @__PURE__ */ jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        className: "no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/60 p-4",
        children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl", children: [
          /* @__PURE__ */ jsxs("h2", { className: "font-display text-lg font-bold text-[#102A43]", children: [
            "Cancel Ticket \xB7 ",
            cancelTarget.pnr
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "mt-1 text-sm text-slate-600", children: [
            cancelTarget.trainName,
            " on ",
            formatDate(cancelTarget.journeyDate),
            "."
          ] }),
          cancelPolicy && /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700", children: [
            /* @__PURE__ */ jsx("p", { className: "font-medium", children: cancelPolicy.tierLabel }),
            /* @__PURE__ */ jsxs("p", { className: "mt-1 font-mono tabular-nums", children: [
              "Fee: ",
              formatCurrency(cancelPolicy.cancellationFee),
              " \xB7 Estimated refund:",
              " ",
              /* @__PURE__ */ jsx("strong", { children: formatCurrency(cancelPolicy.estimatedRefund) })
            ] })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-[11px] text-slate-500", children: "Estimated refund only \u2014 no live payment gateway payout is executed." }),
          /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
            /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs font-medium text-slate-700", children: "Reason" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                value: cancelReason,
                onChange: (e) => setCancelReason(e.target.value),
                placeholder: "Optional cancellation reason",
                className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#2563EB] focus:outline-none"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6 flex justify-end gap-3", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setCancelTarget(null),
                className: "rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43]",
                children: "Keep Ticket"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                disabled: cancelling,
                onClick: () => executeCancel(cancelTarget.pnr, cancelReason),
                className: "rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60",
                children: cancelling ? "Cancelling\u2026" : "Confirm Cancel"
              }
            )
          ] })
        ] })
      }
    )
  ] });
}
export {
  CustomerDashboard
};
