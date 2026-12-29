import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { api } from "../lib/api";
import { formatCurrency, tomorrowISO } from "../lib/format";
function TrainDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const journeyDate = searchParams.get("date") || tomorrowISO();
  const passengers = searchParams.get("passengers") || "1";
  const [train, setTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError("");
    api.get(`/trains/${id}`).then((res) => setTrain(res.data.train)).catch(() => setError("Train details could not be loaded.")).finally(() => setLoading(false));
  }, [id]);
  if (loading) {
    return /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsx("div", { className: "h-64 animate-pulse rounded-xl border border-slate-200 bg-white" }) });
  }
  if (error || !train) {
    return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1200px] px-4 py-20 text-center sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold text-[#102A43]", children: "Train not found" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-slate-600", children: error || "The selected train may no longer be active." }),
      /* @__PURE__ */ jsxs(
        Link,
        {
          to: "/trains",
          className: "mt-6 inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white",
          children: [
            /* @__PURE__ */ jsx(ArrowLeft, { className: "h-4 w-4" }),
            "Back to Find Trains"
          ]
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsxs("div", { className: "min-h-[80vh] bg-[#F5F7FA] pb-20", children: [
    /* @__PURE__ */ jsx("div", { className: "bg-[#102A43] py-10 text-white", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs(
        Link,
        {
          to: "/trains",
          className: "inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white",
          children: [
            /* @__PURE__ */ jsx(ArrowLeft, { className: "h-3.5 w-3.5" }),
            "Back to Find Trains"
          ]
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("p", { className: "font-mono text-xs tabular-nums text-amber-300", children: [
            "Train ",
            train.trainNumber,
            " \xB7 ",
            train.type
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl", children: train.trainName }),
          /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-200", children: [
            /* @__PURE__ */ jsxs("span", { children: [
              train.source,
              " (",
              train.sourceCode,
              ") \u2192 ",
              train.destination,
              " (",
              train.destinationCode,
              ")"
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 tabular-nums", children: [
              /* @__PURE__ */ jsx(Clock, { className: "h-4 w-4 text-slate-400" }),
              train.duration
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsx(Calendar, { className: "h-4 w-4 text-slate-400" }),
              "Runs: ",
              train.runningDays.join(", ")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs(
          Link,
          {
            to: `/book/${train.id}?date=${journeyDate}&passengers=${passengers}`,
            className: "inline-flex items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#fbbf24] whitespace-nowrap",
            children: [
              "Book Ticket",
              /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4" })
            ]
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1200px] px-4 pt-10 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Coach Classes & Live Availability" }),
        /* @__PURE__ */ jsx("div", { className: "mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
          /* @__PURE__ */ jsx("thead", { className: "border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Class" }),
            /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Code" }),
            /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Available Seats" }),
            /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Capacity" }),
            /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Fare / Passenger" }),
            /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Action" })
          ] }) }),
          /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: train.classes.map((cls) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-50/70", children: [
            /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 font-medium text-[#102A43]", children: cls.name }),
            /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 font-mono text-xs text-slate-600", children: cls.code }),
            /* @__PURE__ */ jsx(
              "td",
              {
                className: `px-5 py-3.5 text-right font-mono tabular-nums font-medium ${cls.availableSeats === 0 ? "text-rose-600" : cls.availableSeats < 10 ? "text-amber-700" : "text-emerald-700"}`,
                children: cls.availableSeats === 0 ? "Sold Out" : cls.availableSeats
              }
            ),
            /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right font-mono tabular-nums text-slate-500", children: cls.totalSeats }),
            /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#102A43]", children: formatCurrency(cls.fare) }),
            /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 text-right", children: cls.availableSeats > 0 ? /* @__PURE__ */ jsxs(
              Link,
              {
                to: `/book/${train.id}?date=${journeyDate}&passengers=${passengers}&class=${cls.code}`,
                className: "inline-flex rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap",
                children: [
                  "Select ",
                  cls.code
                ]
              }
            ) : /* @__PURE__ */ jsx("span", { className: "text-xs text-slate-400", children: "Unavailable" }) })
          ] }, cls.code)) })
        ] }) }) })
      ] }),
      /* @__PURE__ */ jsxs("section", { className: "mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12", children: [
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-8", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Route & Timetable" }),
          /* @__PURE__ */ jsx("div", { className: "mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
            /* @__PURE__ */ jsx("thead", { className: "border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600", children: /* @__PURE__ */ jsxs("tr", { children: [
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Station" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Arrival" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5", children: "Departure" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Day" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Distance" }),
              /* @__PURE__ */ jsx("th", { className: "px-5 py-3.5 text-right", children: "Platform" })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: train.schedule.map((stop, idx) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-50/70", children: [
              /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5", children: [
                /* @__PURE__ */ jsx("span", { className: "font-medium text-[#102A43]", children: stop.station }),
                /* @__PURE__ */ jsx("span", { className: "ml-2 font-mono text-xs text-slate-400", children: stop.code })
              ] }),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 font-mono text-xs tabular-nums text-slate-700", children: stop.arrivalTime }),
              /* @__PURE__ */ jsx("td", { className: "px-5 py-3.5 font-mono text-xs tabular-nums text-slate-700", children: stop.departureTime }),
              /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500", children: [
                "Day ",
                stop.day
              ] }),
              /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-600", children: [
                stop.distanceKm,
                " km"
              ] }),
              /* @__PURE__ */ jsxs("td", { className: "px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500", children: [
                "PF ",
                stop.platform
              ] })
            ] }, `${stop.code}-${idx}`)) })
          ] }) }) })
        ] }),
        /* @__PURE__ */ jsxs("aside", { className: "lg:col-span-4", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Onboard Amenities" }),
          /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-xl border border-slate-200 bg-white p-6", children: [
            train.amenities.length > 0 ? /* @__PURE__ */ jsx("ul", { className: "divide-y divide-slate-100 text-sm text-slate-700", children: train.amenities.map((item) => /* @__PURE__ */ jsx("li", { className: "py-2.5 first:pt-0 last:pb-0", children: item }, item)) }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-500", children: "Standard passenger seating and luggage racks." }),
            /* @__PURE__ */ jsxs("div", { className: "mt-6 border-t border-slate-200 pt-5 text-xs leading-relaxed text-slate-500", children: [
              /* @__PURE__ */ jsx("p", { className: "font-semibold text-[#102A43]", children: "Cancellation policy summary" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1.5", children: "More than 48h prior: 10% fee. 24\u201348h prior: 25% fee. Within 24h: 50% fee. Refund amounts are estimated per policy and seats return immediately to live inventory." })
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}
export {
  TrainDetailsPage
};
