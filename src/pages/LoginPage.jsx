import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
function LoginPage() {
  const { login, setupAdmin } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "";
  const [mode, setMode] = useState("login");
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupName, setSetupName] = useState("");
  const [setupMobile, setSetupMobile] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/auth/setup-status").then((res) => setAdminConfigured(res.data.adminConfigured)).catch(() => setAdminConfigured(true));
  }, []);
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(email, password);
      notify(`Welcome back, ${user.name}.`, "success");
      if (from) {
        navigate(from, { replace: true });
      } else {
        navigate(user.role === "admin" ? "/admin" : "/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };
  const handleAdminSetup = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const admin = await setupAdmin({
        name: setupName,
        email,
        mobile: setupMobile,
        password
      });
      setAdminConfigured(true);
      notify(`Administrator account created for ${admin.email}.`, "success");
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Admin setup failed.");
    } finally {
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-[82vh] items-center justify-center bg-[#F5F7FA] px-4 py-14", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm", children: [
    /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: mode === "login" ? "Sign in to RailReserve" : "First-run administrator setup" }),
    /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-sm text-slate-600", children: mode === "login" ? "Access your bookings, printable e-tickets, or administration console." : "No administrator account exists yet. Create the initial admin account to unlock the operations portal." }),
    !adminConfigured && /* @__PURE__ */ jsxs("div", { className: "mt-5 flex rounded-lg bg-slate-100 p-1", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            setMode("login");
            setError("");
          },
          className: `flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${mode === "login" ? "bg-white text-[#102A43] shadow-sm" : "text-slate-600"}`,
          children: "Sign In"
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            setMode("admin-setup");
            setError("");
          },
          className: `flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${mode === "admin-setup" ? "bg-white text-[#102A43] shadow-sm" : "text-slate-600"}`,
          children: "Claim Admin Setup"
        }
      )
    ] }),
    error && /* @__PURE__ */ jsx("div", { className: "mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800", children: error }),
    mode === "login" ? /* @__PURE__ */ jsxs("form", { onSubmit: handleLogin, className: "mt-6 space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "login-email", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Email Address" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "login-email",
            type: "email",
            required: true,
            autoComplete: "email",
            value: email,
            onChange: (e) => setEmail(e.target.value),
            placeholder: "you@example.com",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "login-password", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Password" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "login-password",
            type: "password",
            required: true,
            autoComplete: "current-password",
            value: password,
            onChange: (e) => setPassword(e.target.value),
            placeholder: "Enter your password",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "submit",
          disabled: submitting,
          className: "mt-2 h-11 w-full rounded-lg bg-[#102A43] text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60",
          children: submitting ? "Signing in\u2026" : "Sign In"
        }
      )
    ] }) : /* @__PURE__ */ jsxs("form", { onSubmit: handleAdminSetup, className: "mt-6 space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900", children: [
        /* @__PURE__ */ jsx(ShieldCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-amber-700" }),
        /* @__PURE__ */ jsx("span", { children: "This setup locks permanently once the first administrator account is created." })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "setup-name", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Full Name" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "setup-name",
            required: true,
            value: setupName,
            onChange: (e) => setSetupName(e.target.value),
            placeholder: "Administrator name",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "setup-email", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Admin Email Address" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "setup-email",
            type: "email",
            required: true,
            value: email,
            onChange: (e) => setEmail(e.target.value),
            placeholder: "admin@railreserve.in",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "setup-mobile", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Mobile Number" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "setup-mobile",
            required: true,
            value: setupMobile,
            onChange: (e) => setSetupMobile(e.target.value),
            placeholder: "+91 98765 43210",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "setup-password", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Admin Password (min 6 characters)" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "setup-password",
            type: "password",
            required: true,
            minLength: 6,
            value: password,
            onChange: (e) => setPassword(e.target.value),
            placeholder: "Choose a strong password",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "submit",
          disabled: submitting,
          className: "mt-2 h-11 w-full rounded-lg bg-[#2563EB] text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60",
          children: submitting ? "Creating administrator\u2026" : "Create Administrator Account"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "mt-6 text-center text-sm text-slate-600", children: [
      "New to RailReserve?",
      " ",
      /* @__PURE__ */ jsx(Link, { to: "/register", className: "font-semibold text-[#2563EB] hover:text-[#1D4ED8]", children: "Create an account" })
    ] })
  ] }) });
}
export {
  LoginPage
};
