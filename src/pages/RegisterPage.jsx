import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await register({ name, email, mobile, password, confirmPassword });
      notify(`Account created. Welcome, ${user.name}.`, "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register your account.");
    } finally {
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-[82vh] items-center justify-center bg-[#F5F7FA] px-4 py-14", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm", children: [
    /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold tracking-tight text-[#102A43]", children: "Create your account" }),
    /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-sm text-slate-600", children: "Register once to book tickets, access PNR history, and download e-tickets." }),
    error && /* @__PURE__ */ jsx("div", { className: "mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800", children: error }),
    /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "mt-6 space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "reg-name", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Full Name" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "reg-name",
            required: true,
            autoComplete: "name",
            value: name,
            onChange: (e) => setName(e.target.value),
            placeholder: "e.g. Aarav Sharma",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "reg-email", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Email Address" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "reg-email",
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
        /* @__PURE__ */ jsx("label", { htmlFor: "reg-mobile", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Mobile Number" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "reg-mobile",
            type: "tel",
            required: true,
            autoComplete: "tel",
            value: mobile,
            onChange: (e) => setMobile(e.target.value),
            placeholder: "+91 98765 43210",
            className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "reg-pass", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Password" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "reg-pass",
              type: "password",
              required: true,
              minLength: 6,
              autoComplete: "new-password",
              value: password,
              onChange: (e) => setPassword(e.target.value),
              placeholder: "Min 6 chars",
              className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "reg-confirm", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Confirm Password" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "reg-confirm",
              type: "password",
              required: true,
              minLength: 6,
              autoComplete: "new-password",
              value: confirmPassword,
              onChange: (e) => setConfirmPassword(e.target.value),
              placeholder: "Re-enter",
              className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "submit",
          disabled: submitting,
          className: "mt-2 h-11 w-full rounded-lg bg-[#2563EB] text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60",
          children: submitting ? "Creating account\u2026" : "Register"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "mt-6 text-center text-sm text-slate-600", children: [
      "Already have an account?",
      " ",
      /* @__PURE__ */ jsx(Link, { to: "/login", className: "font-semibold text-[#2563EB] hover:text-[#1D4ED8]", children: "Sign in" })
    ] })
  ] }) });
}
export {
  RegisterPage
};
