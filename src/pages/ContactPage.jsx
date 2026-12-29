import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { CheckCircle2, Mail, Phone, MapPin, Clock } from "lucide-react";
import { api, extractErrorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";
function ContactPage() {
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/contact", { name, email, subject, message });
      setSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      notify("Your inquiry has been submitted to our passenger desk.", "success");
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to send your message. Please verify all fields."));
    } finally {
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "min-h-[80vh] bg-[#F5F7FA] pb-20", children: [
    /* @__PURE__ */ jsx("section", { className: "bg-[#102A43] py-14 text-white", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx("h1", { className: "font-display text-3xl font-bold tracking-tight sm:text-4xl", children: "Contact RailReserve" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 max-w-xl text-sm text-slate-300 sm:text-base", children: "Questions about group reservations, PNR modifications, or timetable updates? Reach our passenger support desk directly." })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-[1200px] px-4 pt-12 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-10 lg:grid-cols-12", children: [
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Passenger Support Channels" }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-slate-600", children: "Our operations team responds to submitted inquiries during daily service hours." }),
        /* @__PURE__ */ jsxs("dl", { className: "mt-8 space-y-6 border-t border-slate-200 pt-8 text-sm", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
            /* @__PURE__ */ jsx(Mail, { className: "mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("dt", { className: "font-semibold text-[#102A43]", children: "Email" }),
              /* @__PURE__ */ jsx("dd", { className: "mt-0.5 text-slate-600", children: "support@railreserve.in" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
            /* @__PURE__ */ jsx(Phone, { className: "mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("dt", { className: "font-semibold text-[#102A43]", children: "Helpline" }),
              /* @__PURE__ */ jsx("dd", { className: "mt-0.5 font-mono tabular-nums text-slate-600", children: "+91 1800 419 7245" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
            /* @__PURE__ */ jsx(MapPin, { className: "mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("dt", { className: "font-semibold text-[#102A43]", children: "Head Office" }),
              /* @__PURE__ */ jsx("dd", { className: "mt-0.5 text-slate-600", children: "Central Railway Concourse, Connaught Place, New Delhi 110001" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
            /* @__PURE__ */ jsx(Clock, { className: "mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("dt", { className: "font-semibold text-[#102A43]", children: "Hours" }),
              /* @__PURE__ */ jsx("dd", { className: "mt-0.5 text-slate-600", children: "Monday \u2013 Sunday \xB7 06:00 to 22:00 IST" })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "lg:col-span-7", children: /* @__PURE__ */ jsx("div", { className: "rounded-xl border border-slate-200 bg-white p-6 sm:p-8", children: submitted ? /* @__PURE__ */ jsxs("div", { className: "py-8 text-center", children: [
        /* @__PURE__ */ jsx(CheckCircle2, { className: "mx-auto h-10 w-10 text-emerald-600" }),
        /* @__PURE__ */ jsx("h3", { className: "mt-4 font-display text-xl font-semibold text-[#102A43]", children: "Message received" }),
        /* @__PURE__ */ jsx("p", { className: "mx-auto mt-2 max-w-md text-sm text-slate-600", children: "Thank you for contacting RailReserve. Our passenger desk has logged your message and will follow up at the email provided." }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => setSubmitted(false),
            className: "mt-6 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-[#102A43] hover:border-[#102A43]",
            children: "Send another message"
          }
        )
      ] }) : /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Send an inquiry" }),
        error && /* @__PURE__ */ jsx("div", { className: "rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800", children: error }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "contact-name", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Full Name" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "contact-name",
                required: true,
                value: name,
                onChange: (e) => setName(e.target.value),
                placeholder: "Your name",
                className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { htmlFor: "contact-email", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Email Address" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "contact-email",
                type: "email",
                required: true,
                value: email,
                onChange: (e) => setEmail(e.target.value),
                placeholder: "you@example.com",
                className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "contact-subject", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Subject" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              id: "contact-subject",
              required: true,
              value: subject,
              onChange: (e) => setSubject(e.target.value),
              placeholder: "e.g. Group reservation query or PNR support",
              className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { htmlFor: "contact-message", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Message" }),
          /* @__PURE__ */ jsx(
            "textarea",
            {
              id: "contact-message",
              rows: 5,
              required: true,
              minLength: 10,
              value: message,
              onChange: (e) => setMessage(e.target.value),
              placeholder: "How can we help with your journey?",
              className: "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "submit",
            disabled: submitting,
            className: "rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60",
            children: submitting ? "Sending\u2026" : "Send Message"
          }
        )
      ] }) }) })
    ] }) })
  ] });
}
export {
  ContactPage
};
