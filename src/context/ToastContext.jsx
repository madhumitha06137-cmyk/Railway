import { jsx, jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
const ToastContext = createContext(void 0);
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const notify = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);
  return /* @__PURE__ */ jsxs(ToastContext.Provider, { value: { notify }, children: [
    children,
    /* @__PURE__ */ jsx(
      "div",
      {
        "aria-live": "polite",
        className: "no-print fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2",
        children: toasts.map((toast) => /* @__PURE__ */ jsxs(
          "div",
          {
            role: "status",
            className: `flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg transition-all duration-200 ${toast.type === "success" ? "border-emerald-200 bg-white text-[#102A43]" : toast.type === "error" ? "border-rose-200 bg-white text-[#102A43]" : "border-slate-200 bg-white text-[#102A43]"}`,
            children: [
              toast.type === "success" && /* @__PURE__ */ jsx(CheckCircle2, { className: "mt-0.5 h-4 w-4 shrink-0 text-emerald-600" }),
              toast.type === "error" && /* @__PURE__ */ jsx(AlertCircle, { className: "mt-0.5 h-4 w-4 shrink-0 text-rose-600" }),
              toast.type === "info" && /* @__PURE__ */ jsx(Info, { className: "mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" }),
              /* @__PURE__ */ jsx("span", { className: "flex-1 leading-snug", children: toast.message }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => dismiss(toast.id),
                  "aria-label": "Dismiss notification",
                  className: "shrink-0 text-slate-400 hover:text-slate-700",
                  children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
                }
              )
            ]
          },
          toast.id
        ))
      }
    )
  ] });
}
function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
export {
  ToastProvider,
  useToast
};
