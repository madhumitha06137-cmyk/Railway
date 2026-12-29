import { jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, ArrowLeftRight, TrainFront } from "lucide-react";
import { api } from "../lib/api";
import { formatCurrency, todayISO, tomorrowISO, totalSeatsAvailable } from "../lib/format";
const COACH_FILTERS = [
  { code: "", label: "All Classes" },
  { code: "1A", label: "1A" },
  { code: "2A", label: "2A" },
  { code: "3A", label: "3A" },
  { code: "SL", label: "SL" },
  { code: "2S", label: "2S" }
];
function TrainsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stations, setStations] = useState([]);
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [source, setSource] = useState(searchParams.get("source") || "");
  const [destination, setDestination] = useState(searchParams.get("destination") || "");
  const [journeyDate, setJourneyDate] = useState(searchParams.get("date") || tomorrowISO());
  const [passengers, setPassengers] = useState(searchParams.get("passengers") || "1");
  const [coachClass, setCoachClass] = useState(searchParams.get("coachClass") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "departure-asc");
  const fetchTrains = useCallback(async (paramsObj) => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (paramsObj.source) qs.set("source", paramsObj.source);
      if (paramsObj.destination) qs.set("destination", paramsObj.destination);
      if (paramsObj.coachClass) qs.set("coachClass", paramsObj.coachClass);
      if (paramsObj.sortBy) qs.set("sortBy", paramsObj.sortBy);
      if (paramsObj.date) qs.set("date", paramsObj.date);
      const res = await api.get(`/trains?${qs.toString()}`);
      setTrains(res.data.trains || []);
    } catch {
      setError("Unable to load trains right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    api.get("/stations").then((res) => setStations(res.data.stations || [])).catch(() => {
    });
  }, []);
  useEffect(() => {
    const s = searchParams.get("source") || "";
    const d = searchParams.get("destination") || "";
    const dt = searchParams.get("date") || tomorrowISO();
    const c = searchParams.get("coachClass") || "";
    const sb = searchParams.get("sortBy") || "departure-asc";
    const px = searchParams.get("passengers") || "1";
    setSource(s);
    setDestination(d);
    setJourneyDate(dt);
    setCoachClass(c);
    setSortBy(sb);
    setPassengers(px);
    fetchTrains({ source: s, destination: d, date: dt, coachClass: c, sortBy: sb });
  }, [searchParams, fetchTrains]);
  const applyFilters = (overrides) => {
    const next = {
      source: overrides?.source ?? source,
      destination: overrides?.destination ?? destination,
      date: overrides?.date ?? journeyDate,
      coachClass: overrides?.coachClass ?? coachClass,
      sortBy: overrides?.sortBy ?? sortBy,
      passengers: overrides?.passengers ?? passengers
    };
    const params = new URLSearchParams();
    if (next.source.trim()) params.set("source", next.source.trim());
    if (next.destination.trim()) params.set("destination", next.destination.trim());
    if (next.date) params.set("date", next.date);
    if (next.coachClass) params.set("coachClass", next.coachClass);
    if (next.sortBy) params.set("sortBy", next.sortBy);
    if (next.passengers) params.set("passengers", next.passengers);
    setSearchParams(params);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    applyFilters();
  };
  const handleReset = () => {
    setSource("");
    setDestination("");
    setCoachClass("");
    setSortBy("departure-asc");
    setSearchParams({ date: tomorrowISO(), sortBy: "departure-asc" });
  };
  return /* @__PURE__ */ jsxs("div", { className: "min-h-[80vh] bg-[#F5F7FA] pb-20", children: [
    /* @__PURE__ */ jsx("div", { className: "border-b border-slate-200 bg-[#102A43] py-10 text-white", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight sm:text-3xl", children: "Find Trains" }),
      /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-sm text-slate-300", children: "Search live routes, compare coach classes, and reserve confirmed seats." }),
      /* @__PURE__ */ jsxs(
        "form",
        {
          onSubmit: handleSubmit,
          className: "mt-6 grid grid-cols-1 items-end gap-3 rounded-xl bg-white p-4 text-[#102A43] shadow-sm md:grid-cols-12",
          children: [
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-3", children: [
              /* @__PURE__ */ jsx("label", { htmlFor: "search-from", className: "mb-1 block text-xs font-medium text-slate-600", children: "From Station" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "search-from",
                  list: "trains-stations",
                  value: source,
                  onChange: (e) => setSource(e.target.value),
                  placeholder: "Any origin",
                  className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#2563EB] focus:outline-none"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "hidden justify-center pb-0.5 md:col-span-1 md:flex", children: /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => {
                  const s = source;
                  setSource(destination);
                  setDestination(s);
                },
                "aria-label": "Swap stations",
                className: "inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]",
                children: /* @__PURE__ */ jsx(ArrowLeftRight, { className: "h-4 w-4" })
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-3", children: [
              /* @__PURE__ */ jsx("label", { htmlFor: "search-to", className: "mb-1 block text-xs font-medium text-slate-600", children: "To Station" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "search-to",
                  list: "trains-stations",
                  value: destination,
                  onChange: (e) => setDestination(e.target.value),
                  placeholder: "Any destination",
                  className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#2563EB] focus:outline-none"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-2", children: [
              /* @__PURE__ */ jsx("label", { htmlFor: "search-date", className: "mb-1 block text-xs font-medium text-slate-600", children: "Journey Date" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "search-date",
                  type: "date",
                  min: todayISO(),
                  value: journeyDate,
                  onChange: (e) => setJourneyDate(e.target.value),
                  className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums focus:border-[#2563EB] focus:outline-none"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-1", children: [
              /* @__PURE__ */ jsx("label", { htmlFor: "search-pax", className: "mb-1 block text-xs font-medium text-slate-600", children: "Pax" }),
              /* @__PURE__ */ jsx(
                "select",
                {
                  id: "search-pax",
                  value: passengers,
                  onChange: (e) => setPassengers(e.target.value),
                  className: "h-10 w-full rounded-lg border border-slate-300 px-2 text-sm tabular-nums focus:border-[#2563EB] focus:outline-none",
                  children: [1, 2, 3, 4, 5, 6].map((n) => /* @__PURE__ */ jsx("option", { value: n, children: n }, n))
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "md:col-span-2", children: /* @__PURE__ */ jsxs(
              "button",
              {
                type: "submit",
                className: "inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap",
                children: [
                  /* @__PURE__ */ jsx(Search, { className: "h-4 w-4" }),
                  "Search"
                ]
              }
            ) })
          ]
        }
      ),
      /* @__PURE__ */ jsx("datalist", { id: "trains-stations", children: stations.map((st) => /* @__PURE__ */ jsx("option", { value: st }, st)) })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
          /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 text-xs font-medium text-slate-500", children: [
            /* @__PURE__ */ jsx(SlidersHorizontal, { className: "h-3.5 w-3.5" }),
            "Class:"
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1", children: COACH_FILTERS.map((cf) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => applyFilters({ coachClass: cf.code }),
              className: `rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${coachClass === cf.code ? "bg-white text-[#102A43] shadow-sm" : "text-slate-600 hover:text-[#102A43]"}`,
              children: cf.label
            },
            cf.code || "all"
          )) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [
          /* @__PURE__ */ jsx("span", { className: "text-xs tabular-nums text-slate-500", children: loading ? "Searching\u2026" : `${trains.length} train${trains.length === 1 ? "" : "s"} found` }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "sort-trains", className: "text-xs font-medium text-slate-500", children: "Sort by:" }),
            /* @__PURE__ */ jsxs(
              "select",
              {
                id: "sort-trains",
                value: sortBy,
                onChange: (e) => applyFilters({ sortBy: e.target.value }),
                className: "h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-[#102A43] focus:border-[#2563EB] focus:outline-none",
                children: [
                  /* @__PURE__ */ jsx("option", { value: "departure-asc", children: "Departure (Earliest)" }),
                  /* @__PURE__ */ jsx("option", { value: "departure-desc", children: "Departure (Latest)" }),
                  /* @__PURE__ */ jsx("option", { value: "fare-asc", children: "Fare (Low to High)" }),
                  /* @__PURE__ */ jsx("option", { value: "fare-desc", children: "Fare (High to Low)" })
                ]
              }
            )
          ] })
        ] })
      ] }),
      error && /* @__PURE__ */ jsx("div", { className: "mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800", children: error }),
      loading ? /* @__PURE__ */ jsx("div", { className: "mt-6 space-y-4", children: [0, 1, 2].map((i) => /* @__PURE__ */ jsx("div", { className: "h-44 animate-pulse rounded-xl border border-slate-200 bg-white" }, i)) }) : trains.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "mt-10 rounded-xl border border-slate-200 bg-white px-6 py-16 text-center", children: [
        /* @__PURE__ */ jsx(TrainFront, { className: "mx-auto h-10 w-10 text-slate-400" }),
        /* @__PURE__ */ jsx("h2", { className: "mt-4 font-display text-lg font-semibold text-[#102A43]", children: "No trains match your search" }),
        /* @__PURE__ */ jsx("p", { className: "mx-auto mt-2 max-w-md text-sm text-slate-600", children: "Try clearing your origin, destination, or coach filter to view all active RailReserve corridors." }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleReset,
            className: "mt-6 rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]",
            children: "Show All Trains"
          }
        )
      ] }) : /* @__PURE__ */ jsx("div", { className: "mt-6 space-y-4", children: trains.map((train) => {
        const seatsTotal = totalSeatsAvailable(train.classes);
        return /* @__PURE__ */ jsxs(
          "article",
          {
            className: "rounded-xl border border-slate-200 bg-white p-6 transition-shadow duration-200 hover:shadow-md",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col justify-between gap-6 lg:flex-row lg:items-center", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline gap-x-3 gap-y-1", children: [
                    /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: train.trainName }),
                    /* @__PURE__ */ jsxs("span", { className: "font-mono text-xs tabular-nums text-slate-500", children: [
                      train.trainNumber,
                      " \xB7 ",
                      train.type
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs("p", { className: "mt-1 text-xs text-slate-500", children: [
                    "Runs: ",
                    train.runningDays.join(", ")
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "mt-5 grid max-w-xl grid-cols-3 items-center gap-3", children: [
                    /* @__PURE__ */ jsxs("div", { children: [
                      /* @__PURE__ */ jsx("p", { className: "font-mono text-2xl font-semibold tabular-nums text-[#102A43]", children: train.departureTime }),
                      /* @__PURE__ */ jsxs("p", { className: "text-xs font-medium text-slate-600", children: [
                        train.source,
                        " (",
                        train.sourceCode,
                        ")"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
                      /* @__PURE__ */ jsx("p", { className: "text-xs font-medium tabular-nums text-slate-500", children: train.duration }),
                      /* @__PURE__ */ jsx("div", { className: "mx-auto my-1.5 h-px w-full bg-slate-300" }),
                      /* @__PURE__ */ jsxs("p", { className: "text-[11px] tabular-nums text-slate-400", children: [
                        train.distanceKm,
                        " km \xB7 ",
                        train.schedule.length,
                        " stops"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
                      /* @__PURE__ */ jsx("p", { className: "font-mono text-2xl font-semibold tabular-nums text-[#102A43]", children: train.arrivalTime }),
                      /* @__PURE__ */ jsxs("p", { className: "text-xs font-medium text-slate-600", children: [
                        train.destination,
                        " (",
                        train.destinationCode,
                        ")"
                      ] })
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 flex-row items-center justify-between gap-6 border-t border-slate-100 pt-4 lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8", children: [
                  /* @__PURE__ */ jsxs("div", { className: "lg:text-right", children: [
                    /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500", children: "Base fare from" }),
                    /* @__PURE__ */ jsx("p", { className: "font-mono text-2xl font-bold tabular-nums text-[#102A43]", children: formatCurrency(train.baseFare) }),
                    /* @__PURE__ */ jsxs("p", { className: "mt-0.5 text-xs font-medium tabular-nums text-emerald-700", children: [
                      seatsTotal,
                      " total seats available"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2.5", children: [
                    /* @__PURE__ */ jsx(
                      Link,
                      {
                        to: `/trains/${train.id}?date=${journeyDate}&passengers=${passengers}`,
                        className: "rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43] transition-colors hover:border-[#102A43] whitespace-nowrap",
                        children: "View Details"
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      Link,
                      {
                        to: `/book/${train.id}?date=${journeyDate}&passengers=${passengers}${coachClass ? `&class=${coachClass}` : ""}`,
                        className: "rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap",
                        children: "Book Now"
                      }
                    )
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-3 lg:grid-cols-5", children: train.classes.map((cls) => /* @__PURE__ */ jsxs(
                Link,
                {
                  to: `/book/${train.id}?date=${journeyDate}&passengers=${passengers}&class=${cls.code}`,
                  className: `rounded-lg border px-3 py-2.5 transition-colors ${cls.availableSeats === 0 ? "border-slate-200 bg-slate-50 text-slate-400 pointer-events-none" : "border-slate-200 bg-[#F5F7FA]/60 hover:border-[#2563EB] hover:bg-blue-50/40"}`,
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-2", children: [
                      /* @__PURE__ */ jsx("span", { className: "font-mono text-xs font-semibold text-[#102A43]", children: cls.code }),
                      /* @__PURE__ */ jsx("span", { className: "font-mono text-xs font-semibold tabular-nums text-[#102A43]", children: formatCurrency(cls.fare) })
                    ] }),
                    /* @__PURE__ */ jsx(
                      "p",
                      {
                        className: `mt-1 text-[11px] font-medium tabular-nums ${cls.availableSeats === 0 ? "text-rose-600" : cls.availableSeats < 10 ? "text-amber-700" : "text-emerald-700"}`,
                        children: cls.availableSeats === 0 ? "Sold out" : `${cls.availableSeats} available`
                      }
                    )
                  ]
                },
                cls.code
              )) })
            ]
          },
          train.id
        );
      }) })
    ] })
  ] });
}
export {
  TrainsPage
};
