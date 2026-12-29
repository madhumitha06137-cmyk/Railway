import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
function Footer() {
  return /* @__PURE__ */ jsx("footer", { className: "no-print border-t border-slate-200 bg-[#102A43] text-slate-300", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8", children: [
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-10 md:grid-cols-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "md:col-span-1", children: [
        /* @__PURE__ */ jsx("span", { className: "font-display text-xl font-bold tracking-tight text-white", children: "RailReserve" }),
        /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm leading-relaxed text-slate-300/90", children: "Dependable railway ticketing, verified seat allocation, and straightforward journey management across major corridors." })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-white", children: "Explore" }),
        /* @__PURE__ */ jsxs("ul", { className: "mt-4 space-y-2.5 text-sm", children: [
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/trains", className: "hover:text-white transition-colors", children: "Find Trains" }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/dashboard/bookings", className: "hover:text-white transition-colors", children: "My Bookings & PNR" }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/about", className: "hover:text-white transition-colors", children: "About RailReserve" }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/contact", className: "hover:text-white transition-colors", children: "Contact Support" }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-white", children: "Account" }),
        /* @__PURE__ */ jsxs("ul", { className: "mt-4 space-y-2.5 text-sm", children: [
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/login", className: "hover:text-white transition-colors", children: "Sign In" }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/register", className: "hover:text-white transition-colors", children: "Create Account" }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/dashboard", className: "hover:text-white transition-colors", children: "Customer Dashboard" }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/admin", className: "hover:text-white transition-colors", children: "Admin Console" }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-white", children: "Passenger Desk" }),
        /* @__PURE__ */ jsxs("ul", { className: "mt-4 space-y-2.5 text-sm text-slate-300/90", children: [
          /* @__PURE__ */ jsx("li", { children: "support@railreserve.in" }),
          /* @__PURE__ */ jsx("li", { className: "font-mono tabular-nums", children: "+91 1800 419 7245" }),
          /* @__PURE__ */ jsx("li", { children: "Central Railway Concourse, New Delhi" }),
          /* @__PURE__ */ jsx("li", { children: "Daily \xB7 06:00 \u2013 22:00 IST" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center", children: [
      /* @__PURE__ */ jsxs("p", { children: [
        "\xA9 ",
        (/* @__PURE__ */ new Date()).getFullYear(),
        " RailReserve Portal. All rights reserved."
      ] }),
      /* @__PURE__ */ jsx("p", { children: "Policy note: Cancellation refund amounts are calculated estimates and are not processed through a live payment gateway." })
    ] })
  ] }) });
}
export {
  Footer
};
