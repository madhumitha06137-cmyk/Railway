import { jsx, jsxs } from "react/jsx-runtime";
import { Download, Printer } from "lucide-react";
import { downloadTicketText, formatCurrency, formatDate } from "../lib/format";
function buildTicketPlainText(booking) {
  const lines = [
    "====================================================",
    "             RAILRESERVE E-TICKET                   ",
    "====================================================",
    `PNR Number       : ${booking.pnr}`,
    `Status           : ${booking.status}`,
    `Booked On        : ${formatDate(booking.bookedAt)}`,
    "----------------------------------------------------",
    `Train            : ${booking.trainName} (${booking.trainNumber})`,
    `From             : ${booking.source} (${booking.sourceCode}) - ${booking.departureTime}`,
    `To               : ${booking.destination} (${booking.destinationCode}) - ${booking.arrivalTime}`,
    `Journey Date     : ${formatDate(booking.journeyDate)}`,
    `Duration         : ${booking.duration}`,
    `Coach Class      : ${booking.coachClassName}`,
    "----------------------------------------------------",
    "PASSENGERS",
    ...booking.passengers.map(
      (p, i) => `  ${i + 1}. ${p.fullName} | ${p.age} yrs, ${p.gender} | Seat: ${p.seatNumber} (${p.berthPreference})`
    ),
    "----------------------------------------------------",
    `Base Fare        : ${formatCurrency(booking.baseAmount)} (${booking.passengers.length} x ${formatCurrency(booking.farePerPassenger)})`,
    `Service Charges  : ${formatCurrency(booking.serviceCharge)}`,
    `Total Fare       : ${formatCurrency(booking.totalFare)}`
  ];
  if (booking.status === "Cancelled") {
    lines.push(
      "----------------------------------------------------",
      `Cancelled On     : ${formatDate(booking.cancelledAt || "")}`,
      `Reason           : ${booking.cancellationReason || "\u2014"}`,
      `Cancellation Fee : ${formatCurrency(booking.cancellationFee || 0)}`,
      `Estimated Refund : ${formatCurrency(booking.estimatedRefund || 0)} (policy estimate)`
    );
  }
  lines.push(
    "====================================================",
    "Note: Cancellation refund figures are policy estimates",
    "and are not live bank refunds without a payment gateway.",
    "===================================================="
  );
  return lines.join("\n");
}
function TicketCard({ booking, showActions = true }) {
  const statusTextColor = booking.status === "Confirmed" ? "text-emerald-700" : booking.status === "Cancelled" ? "text-rose-700" : "text-slate-700";
  return /* @__PURE__ */ jsxs("div", { className: "print-ticket overflow-hidden rounded-xl border border-slate-200 bg-white", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#102A43] px-6 py-4 text-white", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "font-display text-lg font-bold tracking-tight", children: "RailReserve E-Ticket" }),
        /* @__PURE__ */ jsxs("p", { className: "text-xs text-slate-300", children: [
          "Issued ",
          formatDate(booking.bookedAt),
          " \xB7 ",
          booking.coachClassName
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
        /* @__PURE__ */ jsx("p", { className: "text-[11px] text-slate-300", children: "PNR Number" }),
        /* @__PURE__ */ jsx("p", { className: "font-mono text-xl font-bold tracking-wide tabular-nums text-amber-300", children: booking.pnr })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "p-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h3", { className: "font-display text-xl font-semibold text-[#102A43]", children: booking.trainName }),
          /* @__PURE__ */ jsxs("p", { className: "font-mono text-xs tabular-nums text-slate-500", children: [
            "Train ",
            booking.trainNumber,
            " \xB7 Journey Date: ",
            formatDate(booking.journeyDate)
          ] })
        ] }),
        /* @__PURE__ */ jsx("span", { className: `text-sm font-semibold ${statusTextColor}`, children: booking.status })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 items-center gap-4 border-b border-slate-100 py-5", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "font-mono text-2xl font-bold tabular-nums text-[#102A43]", children: booking.departureTime }),
          /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-[#102A43]", children: booking.source }),
          /* @__PURE__ */ jsx("p", { className: "font-mono text-xs text-slate-500", children: booking.sourceCode })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsx("p", { className: "text-xs font-medium tabular-nums text-slate-500", children: booking.duration }),
          /* @__PURE__ */ jsx("div", { className: "mx-auto my-2 h-px w-full max-w-[140px] bg-slate-300" }),
          /* @__PURE__ */ jsx("p", { className: "font-mono text-xs text-slate-500", children: booking.coachClass })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
          /* @__PURE__ */ jsx("p", { className: "font-mono text-2xl font-bold tabular-nums text-[#102A43]", children: booking.arrivalTime }),
          /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-[#102A43]", children: booking.destination }),
          /* @__PURE__ */ jsx("p", { className: "font-mono text-xs text-slate-500", children: booking.destinationCode })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "py-5", children: [
        /* @__PURE__ */ jsx("h4", { className: "text-xs font-semibold text-slate-500", children: "Passenger Manifest" }),
        /* @__PURE__ */ jsx("div", { className: "mt-3 overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
          /* @__PURE__ */ jsx("thead", { className: "border-b border-slate-200 text-xs font-medium text-slate-500", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "py-2 pr-4", children: "Passenger" }),
            /* @__PURE__ */ jsx("th", { className: "py-2 pr-4", children: "Age / Gender" }),
            /* @__PURE__ */ jsx("th", { className: "py-2 pr-4", children: "Berth Preference" }),
            /* @__PURE__ */ jsx("th", { className: "py-2 text-right", children: "Allocated Seat" })
          ] }) }),
          /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-100", children: booking.passengers.map((p, idx) => /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("td", { className: "py-2.5 pr-4 font-medium text-[#102A43]", children: p.fullName }),
            /* @__PURE__ */ jsxs("td", { className: "py-2.5 pr-4 tabular-nums text-slate-600", children: [
              p.age,
              " \xB7 ",
              p.gender
            ] }),
            /* @__PURE__ */ jsx("td", { className: "py-2.5 pr-4 text-slate-600", children: p.berthPreference }),
            /* @__PURE__ */ jsx("td", { className: "py-2.5 text-right font-mono font-semibold text-[#102A43]", children: p.seatNumber })
          ] }, `${p.fullName}-${idx}`)) })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-xs leading-relaxed text-slate-500", children: [
          /* @__PURE__ */ jsxs("p", { className: "font-semibold text-[#102A43]", children: [
            "Holder: ",
            booking.userName
          ] }),
          /* @__PURE__ */ jsx("p", { children: booking.userEmail }),
          booking.status === "Cancelled" && /* @__PURE__ */ jsxs("div", { className: "mt-3 space-y-1 text-rose-800", children: [
            /* @__PURE__ */ jsxs("p", { children: [
              "Cancelled: ",
              formatDate(booking.cancelledAt || "")
            ] }),
            /* @__PURE__ */ jsxs("p", { children: [
              "Reason: ",
              booking.cancellationReason
            ] }),
            /* @__PURE__ */ jsxs("p", { className: "font-mono tabular-nums", children: [
              "Cancellation fee: ",
              formatCurrency(booking.cancellationFee || 0),
              " \xB7 Estimated refund: ",
              formatCurrency(booking.estimatedRefund || 0)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("dl", { className: "space-y-1.5 text-sm sm:ml-auto sm:w-64", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-slate-600", children: [
            /* @__PURE__ */ jsxs("dt", { children: [
              "Base fare (",
              booking.passengers.length,
              " \xD7 ",
              formatCurrency(booking.farePerPassenger),
              ")"
            ] }),
            /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums", children: formatCurrency(booking.baseAmount) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-slate-600", children: [
            /* @__PURE__ */ jsx("dt", { children: "Service charges" }),
            /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums", children: formatCurrency(booking.serviceCharge) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between border-t border-slate-200 pt-2 font-semibold text-[#102A43]", children: [
            /* @__PURE__ */ jsx("dt", { children: "Total Fare" }),
            /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums", children: formatCurrency(booking.totalFare) })
          ] })
        ] })
      ] }),
      showActions && /* @__PURE__ */ jsxs("div", { className: "no-print mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => window.print(),
            className: "inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43] transition-colors hover:border-[#102A43]",
            children: [
              /* @__PURE__ */ jsx(Printer, { className: "h-3.5 w-3.5" }),
              "Print Ticket"
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => downloadTicketText(buildTicketPlainText(booking), `RailReserve-${booking.pnr}.txt`),
            className: "inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]",
            children: [
              /* @__PURE__ */ jsx(Download, { className: "h-3.5 w-3.5" }),
              "Download Ticket"
            ]
          }
        )
      ] })
    ] })
  ] });
}
export {
  TicketCard,
  buildTicketPlainText
};
