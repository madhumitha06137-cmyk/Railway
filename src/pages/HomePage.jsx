import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeftRight, Search, Calendar, Users, MapPin } from "lucide-react";
import { api } from "../lib/api";
import { formatCurrency, todayISO, tomorrowISO, totalSeatsAvailable } from "../lib/format";
import { SafeImage } from "../components/SafeImage";
const HERO_IMAGE = "/src/assets/images/hero_express_train_1798024040059.jpg";
const DEST_COASTAL = "/src/assets/images/dest_coastal_express_1798024040386.jpg";
const DEST_MOUNTAIN = "/src/assets/images/dest_mountain_pass_1798024041351.jpg";
const DEST_TERMINAL = "/src/assets/images/dest_metro_terminal_1798024039165.jpg";
const COACH_INTERIOR = "/src/assets/images/coach_first_class_1798024042056.jpg";
const POPULAR_DESTINATIONS = [
  {
    title: "Konkan Coast & Goa",
    route: "Mumbai Central \u2192 Madgaon Goa",
    from: "Mumbai Central",
    to: "Madgaon Goa",
    meta: "8h 20m \xB7 Daily departures",
    image: DEST_COASTAL,
    span: "lg:col-span-2"
  },
  {
    title: "Deccan & Aravalli Hills",
    route: "Jaipur Junction \u2192 Udaipur City",
    from: "Jaipur Junction",
    to: "Udaipur City",
    meta: "7h 15m \xB7 Scenic express",
    image: DEST_MOUNTAIN,
    span: "lg:col-span-1"
  },
  {
    title: "National Rail Concourses",
    route: "New Delhi \u2192 Mumbai Central",
    from: "New Delhi",
    to: "Mumbai Central",
    meta: "15h 40m \xB7 Overnight Rajdhani",
    image: DEST_TERMINAL,
    span: "lg:col-span-1"
  },
  {
    title: "Executive First-Class Suites",
    route: "Bengaluru City \u2192 Chennai Central",
    from: "Bengaluru City",
    to: "Chennai Central",
    meta: "4h 25m \xB7 High-speed chair",
    image: COACH_INTERIOR,
    span: "lg:col-span-2"
  }
];
const BOOKING_STEPS = [
  {
    num: "01",
    title: "Search live corridors",
    desc: "Enter your origin, destination, and journey date to inspect schedules, coach categories, and remaining seat counts."
  },
  {
    num: "02",
    title: "Enter passenger preferences",
    desc: "Add up to six travelers with age, gender, and optional lower, upper, or window berth preferences."
  },
  {
    num: "03",
    title: "Pick your coach class",
    desc: "Compare transparent fares across AC First Class (1A), AC 2 Tier (2A), AC 3 Tier (3A), Sleeper (SL), and Second Sitting (2S)."
  },
  {
    num: "04",
    title: "Receive instant PNR & ticket",
    desc: "Seats are allocated atomically against live capacity, issuing a printable and downloadable ticket immediately."
  }
];
const TESTIMONIALS = [
  {
    quote: "Booking our team trip from Bengaluru to Chennai took under three minutes, and having exact coach seats allocated before arrival removed every platform scramble.",
    name: "Ananya Nair",
    role: "Operations Lead, Kaveri Logistics"
  },
  {
    quote: "When my conference moved back a week, cancelling by PNR updated the refund estimate and released the berth immediately with a clear confirmation record.",
    name: "Rohan Deshmukh",
    role: "Civil Engineer, Pune"
  },
  {
    quote: "Comparing Sleeper and 3A fares side by side without clutter makes planning overnight journeys between New Delhi and Kolkata genuinely straightforward.",
    name: "Meera Chatterjee",
    role: "Independent Architect, Kolkata"
  }
];
function HomePage() {
  const navigate = useNavigate();
  const [stations, setStations] = useState([]);
  const [featuredTrains, setFeaturedTrains] = useState([]);
  const [loadingTrains, setLoadingTrains] = useState(true);
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [journeyDate, setJourneyDate] = useState(tomorrowISO());
  const [passengers, setPassengers] = useState("1");
  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/stations"),
      api.get("/trains?featured=true")
    ]).then(([stRes, trRes]) => {
      if (!active) return;
      setStations(stRes.data.stations || []);
      setFeaturedTrains(trRes.data.trains || []);
    }).catch(() => {
      if (!active) return;
      setFeaturedTrains([]);
    }).finally(() => {
      if (active) setLoadingTrains(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const handleSwap = () => {
    setSource(destination);
    setDestination(source);
  };
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (source.trim()) params.set("source", source.trim());
    if (destination.trim()) params.set("destination", destination.trim());
    if (journeyDate) params.set("date", journeyDate);
    if (passengers) params.set("passengers", passengers);
    navigate(`/trains?${params.toString()}`);
  };
  return /* @__PURE__ */ jsxs("div", { className: "bg-[#F5F7FA]", children: [
    /* @__PURE__ */ jsxs("section", { className: "relative overflow-hidden bg-[#102A43]", children: [
      /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 overflow-hidden", children: [
        /* @__PURE__ */ jsx(
          SafeImage,
          {
            src: HERO_IMAGE,
            alt: "High-speed passenger train gliding across a sunlit viaduct",
            fallbackLabel: "RailReserve Express Network",
            className: "hero-photo-motion h-full w-full object-cover object-center"
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": "true",
            className: "hero-speed-sheen pointer-events-none absolute inset-0"
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": "true",
            className: "absolute inset-0 bg-gradient-to-r from-[#0B1F33]/92 via-[#102A43]/74 to-[#102A43]/24"
          }
        )
      ] }),
      /* @__PURE__ */ jsx("div", { className: "relative mx-auto max-w-[1280px] px-4 pt-20 pb-28 sm:px-6 lg:px-8 lg:pt-28 lg:pb-32", children: /* @__PURE__ */ jsxs("div", { className: "max-w-2xl", children: [
        /* @__PURE__ */ jsx("h1", { className: "font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] font-bold tracking-tight text-white", children: "Your Journey Begins with RailReserve" }),
        /* @__PURE__ */ jsx("p", { className: "mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg", children: "Discover destinations, book train tickets, and manage your journeys with ease." }),
        /* @__PURE__ */ jsxs("div", { className: "mt-8 flex flex-wrap items-center gap-4", children: [
          /* @__PURE__ */ jsxs(
            Link,
            {
              to: "/trains",
              className: "inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#fbbf24]",
              children: [
                "Explore All Trains",
                /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4" })
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            Link,
            {
              to: "/dashboard/bookings",
              className: "inline-flex items-center text-sm font-medium text-white/90 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white",
              children: "Manage PNR Booking"
            }
          )
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx("section", { className: "relative z-10 mx-auto -mt-14 max-w-[1200px] px-4 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs(
      "form",
      {
        onSubmit: handleSearchSubmit,
        className: "rounded-xl border border-slate-200 bg-white p-5 shadow-lg shadow-[#102A43]/8 sm:p-6",
        "aria-label": "Search train journeys",
        children: [
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 items-end gap-4 md:grid-cols-12", children: [
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-3", children: [
              /* @__PURE__ */ jsxs("label", { htmlFor: "hero-from", className: "mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600", children: [
                /* @__PURE__ */ jsx(MapPin, { className: "h-3.5 w-3.5 text-[#2563EB]" }),
                "From Station"
              ] }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "hero-from",
                  list: "station-options",
                  type: "text",
                  value: source,
                  onChange: (e) => setSource(e.target.value),
                  placeholder: "e.g. New Delhi",
                  className: "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#102A43] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "hidden justify-center pb-1.5 md:col-span-1 md:flex", children: /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: handleSwap,
                title: "Swap stations",
                "aria-label": "Swap origin and destination stations",
                className: "inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]",
                children: /* @__PURE__ */ jsx(ArrowLeftRight, { className: "h-4 w-4" })
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-3", children: [
              /* @__PURE__ */ jsxs("label", { htmlFor: "hero-to", className: "mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600", children: [
                /* @__PURE__ */ jsx(MapPin, { className: "h-3.5 w-3.5 text-[#F59E0B]" }),
                "To Station"
              ] }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "hero-to",
                  list: "station-options",
                  type: "text",
                  value: destination,
                  onChange: (e) => setDestination(e.target.value),
                  placeholder: "e.g. Mumbai Central",
                  className: "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#102A43] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-2", children: [
              /* @__PURE__ */ jsxs("label", { htmlFor: "hero-date", className: "mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600", children: [
                /* @__PURE__ */ jsx(Calendar, { className: "h-3.5 w-3.5 text-slate-500" }),
                "Journey Date"
              ] }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "hero-date",
                  type: "date",
                  min: todayISO(),
                  value: journeyDate,
                  onChange: (e) => setJourneyDate(e.target.value),
                  className: "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "md:col-span-1", children: [
              /* @__PURE__ */ jsxs("label", { htmlFor: "hero-pax", className: "mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600", children: [
                /* @__PURE__ */ jsx(Users, { className: "h-3.5 w-3.5 text-slate-500" }),
                "Pax"
              ] }),
              /* @__PURE__ */ jsx(
                "select",
                {
                  id: "hero-pax",
                  value: passengers,
                  onChange: (e) => setPassengers(e.target.value),
                  className: "h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20",
                  children: [1, 2, 3, 4, 5, 6].map((n) => /* @__PURE__ */ jsx("option", { value: n, children: n }, n))
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "md:col-span-2", children: /* @__PURE__ */ jsxs(
              "button",
              {
                type: "submit",
                className: "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap",
                children: [
                  /* @__PURE__ */ jsx(Search, { className: "h-4 w-4" }),
                  "Search Trains"
                ]
              }
            ) })
          ] }),
          /* @__PURE__ */ jsx("datalist", { id: "station-options", children: stations.map((st) => /* @__PURE__ */ jsx("option", { value: st }, st)) })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxs("section", { className: "mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl", children: "Featured Express Services" }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-slate-600", children: "High-demand intercity and overnight corridors with live coach availability." })
        ] }),
        /* @__PURE__ */ jsxs(
          Link,
          {
            to: "/trains",
            className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap",
            children: [
              "View all departures",
              /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4" })
            ]
          }
        )
      ] }),
      loadingTrains ? /* @__PURE__ */ jsx("div", { className: "mt-8 grid grid-cols-1 gap-6 md:grid-cols-2", children: [0, 1, 2, 3].map((i) => /* @__PURE__ */ jsx("div", { className: "h-44 animate-pulse rounded-xl border border-slate-200 bg-white" }, i)) }) : featuredTrains.length === 0 ? /* @__PURE__ */ jsx("div", { className: "mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600", children: "No featured trains available right now." }) : /* @__PURE__ */ jsx("div", { className: "mt-8 grid grid-cols-1 gap-6 md:grid-cols-2", children: featuredTrains.slice(0, 4).map((train) => {
        const seatsLeft = totalSeatsAvailable(train.classes);
        return /* @__PURE__ */ jsxs(
          "article",
          {
            className: "flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-shadow duration-200 hover:shadow-md",
            children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline justify-between gap-2", children: [
                  /* @__PURE__ */ jsx("h3", { className: "font-display text-lg font-semibold text-[#102A43]", children: train.trainName }),
                  /* @__PURE__ */ jsxs("span", { className: "font-mono text-xs font-medium tabular-nums text-slate-500", children: [
                    train.trainNumber,
                    " \xB7 ",
                    train.type
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "mt-5 grid grid-cols-3 items-center gap-2 border-y border-slate-100 py-4", children: [
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx("p", { className: "font-mono text-xl font-semibold tabular-nums text-[#102A43]", children: train.departureTime }),
                    /* @__PURE__ */ jsxs("p", { className: "mt-0.5 text-xs text-slate-500", children: [
                      train.source,
                      " (",
                      train.sourceCode,
                      ")"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
                    /* @__PURE__ */ jsx("p", { className: "text-xs font-medium tabular-nums text-slate-500", children: train.duration }),
                    /* @__PURE__ */ jsx("div", { className: "mx-auto mt-1.5 h-px w-full max-w-[120px] bg-slate-300" }),
                    /* @__PURE__ */ jsxs("p", { className: "mt-1 text-[11px] tabular-nums text-slate-400", children: [
                      train.distanceKm,
                      " km"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
                    /* @__PURE__ */ jsx("p", { className: "font-mono text-xl font-semibold tabular-nums text-[#102A43]", children: train.arrivalTime }),
                    /* @__PURE__ */ jsxs("p", { className: "mt-0.5 text-xs text-slate-500", children: [
                      train.destination,
                      " (",
                      train.destinationCode,
                      ")"
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600", children: [
                  /* @__PURE__ */ jsxs("span", { children: [
                    "Classes: ",
                    train.classes.map((c) => c.code).join(" \xB7 ")
                  ] }),
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "/" }),
                  /* @__PURE__ */ jsxs("span", { className: "tabular-nums font-medium text-emerald-700", children: [
                    seatsLeft,
                    " seats open"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-5 flex items-center justify-between gap-4 pt-1", children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("p", { className: "text-[11px] text-slate-500", children: "Starting from" }),
                  /* @__PURE__ */ jsx("p", { className: "font-mono text-lg font-semibold tabular-nums text-[#102A43]", children: formatCurrency(train.baseFare) })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsx(
                    Link,
                    {
                      to: `/trains/${train.id}?date=${journeyDate}`,
                      className: "rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43] transition-colors hover:border-[#102A43] whitespace-nowrap",
                      children: "View Details"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    Link,
                    {
                      to: `/book/${train.id}?date=${journeyDate}&passengers=${passengers}`,
                      className: "rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB] whitespace-nowrap",
                      children: "Book Now"
                    }
                  )
                ] })
              ] })
            ]
          },
          train.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsx("section", { className: "bg-white py-20", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "max-w-xl", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl", children: "Popular Destinations" }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-slate-600", children: "Select a corridor to jump straight to live departures and available coach classes." })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3", children: POPULAR_DESTINATIONS.map((dest) => /* @__PURE__ */ jsxs(
        Link,
        {
          to: `/trains?source=${encodeURIComponent(dest.from)}&destination=${encodeURIComponent(dest.to)}&date=${journeyDate}`,
          className: `group relative overflow-hidden rounded-xl ${dest.span} h-72 sm:h-80`,
          children: [
            /* @__PURE__ */ jsx(
              SafeImage,
              {
                src: dest.image,
                alt: dest.title,
                fallbackLabel: dest.route,
                className: "h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                "aria-hidden": "true",
                className: "absolute inset-0 bg-gradient-to-t from-[#0B1F33]/90 via-[#0B1F33]/35 to-transparent"
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "absolute right-0 bottom-0 left-0 p-6 text-white", children: [
              /* @__PURE__ */ jsx("p", { className: "text-xs font-medium text-slate-200", children: dest.meta }),
              /* @__PURE__ */ jsx("h3", { className: "mt-1 font-display text-xl font-bold", children: dest.title }),
              /* @__PURE__ */ jsxs("p", { className: "mt-1 flex items-center gap-1.5 text-sm text-slate-200", children: [
                dest.route,
                /* @__PURE__ */ jsx(ArrowRight, { className: "h-3.5 w-3.5 transition-transform group-hover:translate-x-1" })
              ] })
            ] })
          ]
        },
        dest.title
      )) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-14 lg:grid-cols-12", children: [
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl", children: "Built for predictable rail reservations" }),
        /* @__PURE__ */ jsx("p", { className: "mt-4 text-sm leading-relaxed text-slate-600 sm:text-base", children: "RailReserve connects passengers directly to live seat inventories, eliminating duplicate bookings and confusing fare tables." }),
        /* @__PURE__ */ jsxs("dl", { className: "mt-8 space-y-6 border-t border-slate-200 pt-8", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("dt", { className: "font-display text-sm font-semibold text-[#102A43]", children: "Atomic seat protection" }),
            /* @__PURE__ */ jsx("dd", { className: "mt-1 text-sm text-slate-600", children: "Every booking verifies and decrements coach availability in a single server transaction so confirmed tickets never exceed capacity." })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("dt", { className: "font-display text-sm font-semibold text-[#102A43]", children: "Clear fare breakdown" }),
            /* @__PURE__ */ jsx("dd", { className: "mt-1 text-sm text-slate-600", children: "Base coach fare, passenger count, and reservation charges are itemized before you confirm your ticket." })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("dt", { className: "font-display text-sm font-semibold text-[#102A43]", children: "Self-service PNR cancellation" }),
            /* @__PURE__ */ jsx("dd", { className: "mt-1 text-sm text-slate-600", children: "Cancel eligible upcoming journeys using your PNR to immediately release seats back to the network and calculate your estimated refund." })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7", children: [
        /* @__PURE__ */ jsx("h3", { className: "font-display text-xl font-semibold text-[#102A43]", children: "How booking works" }),
        /* @__PURE__ */ jsx("div", { className: "mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white", children: BOOKING_STEPS.map((step) => /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-2 p-6 sm:grid-cols-12 sm:gap-6", children: [
          /* @__PURE__ */ jsxs("span", { className: "font-mono text-sm font-semibold tabular-nums text-[#2563EB] sm:col-span-2", children: [
            step.num,
            "."
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "sm:col-span-10", children: [
            /* @__PURE__ */ jsx("h4", { className: "font-display text-base font-semibold text-[#102A43]", children: step.title }),
            /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-sm leading-relaxed text-slate-600", children: step.desc })
          ] })
        ] }, step.num)) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "border-t border-slate-200 bg-white py-20", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "max-w-lg", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl", children: "From frequent passengers" }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-slate-600", children: "Experiences shared by commuters, families, and operations teams booking with RailReserve." })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-10 grid grid-cols-1 gap-8 md:grid-cols-3", children: TESTIMONIALS.map((item) => /* @__PURE__ */ jsxs("figure", { className: "flex flex-col justify-between border-t border-slate-200 pt-6", children: [
        /* @__PURE__ */ jsxs("blockquote", { className: "text-sm leading-relaxed text-slate-700", children: [
          "\u201C",
          item.quote,
          "\u201D"
        ] }),
        /* @__PURE__ */ jsxs("figcaption", { className: "mt-6", children: [
          /* @__PURE__ */ jsx("p", { className: "font-display text-sm font-semibold text-[#102A43]", children: item.name }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500", children: item.role })
        ] })
      ] }, item.name)) })
    ] }) })
  ] });
}
export {
  HomePage
};
