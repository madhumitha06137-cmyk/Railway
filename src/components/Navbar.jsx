import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
const navLinkClass = ({ isActive }) => `whitespace-nowrap shrink-0 text-sm font-medium transition-colors duration-150 ${isActive ? "text-[#102A43] underline decoration-[#2563EB] decoration-2 underline-offset-8" : "text-slate-600 hover:text-[#102A43]"}`;
function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    notify("You have been signed out.", "info");
    navigate("/");
  };
  return /* @__PURE__ */ jsxs("header", { className: "no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx(
        Link,
        {
          to: "/",
          onClick: () => setMobileOpen(false),
          className: "font-display whitespace-nowrap shrink-0 text-xl font-bold tracking-tight text-[#102A43]",
          children: "RailReserve"
        }
      ),
      /* @__PURE__ */ jsxs("nav", { className: "hidden items-center gap-7 md:flex", "aria-label": "Primary", children: [
        /* @__PURE__ */ jsx(NavLink, { to: "/", end: true, className: navLinkClass, children: "Home" }),
        /* @__PURE__ */ jsx(NavLink, { to: "/trains", className: navLinkClass, children: "Find Trains" }),
        /* @__PURE__ */ jsx(
          NavLink,
          {
            to: isAdmin ? "/admin" : "/dashboard/bookings",
            className: navLinkClass,
            children: isAdmin ? "Admin Portal" : "My Bookings"
          }
        ),
        /* @__PURE__ */ jsx(NavLink, { to: "/about", className: navLinkClass, children: "About" }),
        /* @__PURE__ */ jsx(NavLink, { to: "/contact", className: navLinkClass, children: "Contact" })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "hidden items-center gap-4 shrink-0 md:flex", children: isAuthenticated && user ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Link,
          {
            to: isAdmin ? "/admin" : "/dashboard",
            className: "whitespace-nowrap shrink-0 text-sm font-medium text-slate-700 hover:text-[#102A43]",
            children: user.name.split(" ")[0]
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleLogout,
            className: "whitespace-nowrap shrink-0 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e3f60]",
            children: "Sign Out"
          }
        )
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/register",
            className: "whitespace-nowrap shrink-0 text-sm font-medium text-slate-600 transition-colors hover:text-[#102A43]",
            children: "Register"
          }
        ),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/login",
            className: "whitespace-nowrap shrink-0 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]",
            children: "Sign In"
          }
        )
      ] }) }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => setMobileOpen((prev) => !prev),
          "aria-label": mobileOpen ? "Close navigation menu" : "Open navigation menu",
          "aria-expanded": mobileOpen,
          className: "inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#102A43] hover:bg-slate-100 md:hidden",
          children: mobileOpen ? /* @__PURE__ */ jsx(X, { className: "h-5 w-5" }) : /* @__PURE__ */ jsx(Menu, { className: "h-5 w-5" })
        }
      )
    ] }),
    mobileOpen && /* @__PURE__ */ jsxs("div", { className: "border-t border-slate-200 bg-white px-4 py-4 md:hidden", children: [
      /* @__PURE__ */ jsxs("nav", { className: "flex flex-col gap-1", "aria-label": "Mobile", children: [
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50",
            children: "Home"
          }
        ),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/trains",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50",
            children: "Find Trains"
          }
        ),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: isAdmin ? "/admin" : "/dashboard/bookings",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50",
            children: isAdmin ? "Admin Portal" : "My Bookings"
          }
        ),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/about",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50",
            children: "About"
          }
        ),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/contact",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg px-3 py-2.5 text-sm font-medium text-[#102A43] hover:bg-slate-50",
            children: "Contact"
          }
        )
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4", children: isAuthenticated && user ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Link,
          {
            to: isAdmin ? "/admin" : "/dashboard",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-[#102A43]",
            children: isAdmin ? "Admin Dashboard" : "Customer Dashboard"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleLogout,
            className: "rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-semibold text-white",
            children: "Sign Out"
          }
        )
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/login",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg bg-[#102A43] px-4 py-2.5 text-center text-sm font-semibold text-white",
            children: "Sign In"
          }
        ),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/register",
            onClick: () => setMobileOpen(false),
            className: "rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-[#102A43]",
            children: "Register"
          }
        )
      ] }) })
    ] })
  ] });
}
export {
  Navbar
};
