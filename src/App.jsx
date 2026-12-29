import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { TrainsPage } from "./pages/TrainsPage";
import { TrainDetailsPage } from "./pages/TrainDetailsPage";
import { BookingPage } from "./pages/BookingPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { CustomerDashboard } from "./pages/CustomerDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}
function App() {
  return /* @__PURE__ */ jsx(BrowserRouter, { children: /* @__PURE__ */ jsx(AuthProvider, { children: /* @__PURE__ */ jsxs(ToastProvider, { children: [
    /* @__PURE__ */ jsx(ScrollToTop, {}),
    /* @__PURE__ */ jsxs("div", { className: "flex min-h-screen flex-col bg-[#F5F7FA] text-[#102A43]", children: [
      /* @__PURE__ */ jsx(Navbar, {}),
      /* @__PURE__ */ jsx("div", { className: "flex-1", children: /* @__PURE__ */ jsxs(Routes, { children: [
        /* @__PURE__ */ jsx(Route, { path: "/", element: /* @__PURE__ */ jsx(HomePage, {}) }),
        /* @__PURE__ */ jsx(Route, { path: "/trains", element: /* @__PURE__ */ jsx(TrainsPage, {}) }),
        /* @__PURE__ */ jsx(Route, { path: "/trains/:id", element: /* @__PURE__ */ jsx(TrainDetailsPage, {}) }),
        /* @__PURE__ */ jsx(Route, { path: "/about", element: /* @__PURE__ */ jsx(AboutPage, {}) }),
        /* @__PURE__ */ jsx(Route, { path: "/contact", element: /* @__PURE__ */ jsx(ContactPage, {}) }),
        /* @__PURE__ */ jsx(Route, { path: "/login", element: /* @__PURE__ */ jsx(LoginPage, {}) }),
        /* @__PURE__ */ jsx(Route, { path: "/register", element: /* @__PURE__ */ jsx(RegisterPage, {}) }),
        /* @__PURE__ */ jsx(
          Route,
          {
            path: "/book/:trainId",
            element: /* @__PURE__ */ jsx(ProtectedRoute, { children: /* @__PURE__ */ jsx(BookingPage, {}) })
          }
        ),
        /* @__PURE__ */ jsx(
          Route,
          {
            path: "/dashboard",
            element: /* @__PURE__ */ jsx(ProtectedRoute, { children: /* @__PURE__ */ jsx(CustomerDashboard, { initialTab: "overview" }) })
          }
        ),
        /* @__PURE__ */ jsx(
          Route,
          {
            path: "/dashboard/bookings",
            element: /* @__PURE__ */ jsx(ProtectedRoute, { children: /* @__PURE__ */ jsx(CustomerDashboard, { initialTab: "bookings" }) })
          }
        ),
        /* @__PURE__ */ jsx(
          Route,
          {
            path: "/dashboard/cancel",
            element: /* @__PURE__ */ jsx(ProtectedRoute, { children: /* @__PURE__ */ jsx(CustomerDashboard, { initialTab: "cancel" }) })
          }
        ),
        /* @__PURE__ */ jsx(
          Route,
          {
            path: "/dashboard/profile",
            element: /* @__PURE__ */ jsx(ProtectedRoute, { children: /* @__PURE__ */ jsx(CustomerDashboard, { initialTab: "profile" }) })
          }
        ),
        /* @__PURE__ */ jsx(
          Route,
          {
            path: "/admin",
            element: /* @__PURE__ */ jsx(ProtectedRoute, { requireAdmin: true, children: /* @__PURE__ */ jsx(AdminDashboard, {}) })
          }
        ),
        /* @__PURE__ */ jsx(Route, { path: "*", element: /* @__PURE__ */ jsx(Navigate, { to: "/", replace: true }) })
      ] }) }),
      /* @__PURE__ */ jsx(Footer, {})
    ] })
  ] }) }) });
}
export {
  App as default
};
