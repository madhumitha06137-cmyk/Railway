import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SafeImage } from "../components/SafeImage";
const TERMINAL_IMG = "/src/assets/images/dest_metro_terminal_1798024039165.jpg";
const COACH_IMG = "/src/assets/images/coach_first_class_1798024042056.jpg";
function AboutPage() {
  return /* @__PURE__ */ jsxs("div", { className: "bg-[#F5F7FA] pb-20", children: [
    /* @__PURE__ */ jsx("section", { className: "bg-[#102A43] py-16 text-white", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx("h1", { className: "font-display max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl", children: "About RailReserve" }),
      /* @__PURE__ */ jsx("p", { className: "mt-4 max-w-2xl text-base leading-relaxed text-slate-300", children: "RailReserve is a modern railway reservation and operations platform designed to keep route discovery, seat allocation, and journey management fast and transparent." })
    ] }) }),
    /* @__PURE__ */ jsxs("section", { className: "mx-auto max-w-[1200px] px-4 pt-16 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 items-stretch gap-10 lg:grid-cols-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col justify-center", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-2xl font-bold text-[#102A43]", children: "Built around reliable seat inventory" }),
          /* @__PURE__ */ jsx("p", { className: "mt-4 text-sm leading-relaxed text-slate-600 sm:text-base", children: "Every reservation placed through RailReserve runs through an atomic server-side transaction. Available coach capacity is verified and reduced at confirmation time, and cancelled PNRs immediately restore released seats back to public inventory." }),
          /* @__PURE__ */ jsx("p", { className: "mt-4 text-sm leading-relaxed text-slate-600 sm:text-base", children: "Administrators manage active routes, coach classes, timetables, customer records, and cancellation trends from a dedicated operations console protected by role-based access control." }),
          /* @__PURE__ */ jsx("div", { className: "mt-8", children: /* @__PURE__ */ jsxs(
            Link,
            {
              to: "/trains",
              className: "inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]",
              children: [
                "Browse Live Routes",
                /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4" })
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-xl border border-slate-200 bg-white", children: /* @__PURE__ */ jsx(
          SafeImage,
          {
            src: TERMINAL_IMG,
            alt: "Modern railway terminal concourse with express trains",
            fallbackLabel: "RailReserve Network Terminal",
            className: "h-80 w-full object-cover lg:h-full"
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-16 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-2", children: [
        /* @__PURE__ */ jsx("div", { className: "order-2 overflow-hidden rounded-xl border border-slate-200 bg-white lg:order-1", children: /* @__PURE__ */ jsx(
          SafeImage,
          {
            src: COACH_IMG,
            alt: "Comfortable first-class passenger cabin overlooking countryside",
            fallbackLabel: "First-Class Cabin Experience",
            className: "h-80 w-full object-cover lg:h-full"
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "order-1 flex flex-col justify-center lg:order-2", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-2xl font-bold text-[#102A43]", children: "Clear policies across every coach class" }),
          /* @__PURE__ */ jsxs("dl", { className: "mt-6 space-y-5 border-t border-slate-200 pt-6 text-sm", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("dt", { className: "font-semibold text-[#102A43]", children: "Five travel categories" }),
              /* @__PURE__ */ jsx("dd", { className: "mt-1 text-slate-600", children: "AC First Class (1A), AC 2 Tier (2A), AC 3 Tier (3A), Sleeper (SL), and Second Sitting (2S) with itemized fares shown upfront." })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("dt", { className: "font-semibold text-[#102A43]", children: "Printable PNR e-tickets" }),
              /* @__PURE__ */ jsx("dd", { className: "mt-1 text-slate-600", children: "Confirmed bookings generate a unique PNR reference and allocated seat codes ready to print or download offline." })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("dt", { className: "font-semibold text-[#102A43]", children: "Transparent cancellation terms" }),
              /* @__PURE__ */ jsx("dd", { className: "mt-1 text-slate-600", children: "More than 48h prior: 10% fee \xB7 24\u201348h prior: 25% fee \xB7 Under 24h: 50% fee. Estimated refund calculations are recorded with every cancellation." })
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}
export {
  AboutPage
};
