import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { api, extractErrorMessage } from "../lib/api";
import { formatCurrency, formatDate, todayISO, tomorrowISO } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { TicketCard } from "../components/TicketCard";
const STEPS = [
  { num: 1, title: "Select Train" },
  { num: 2, title: "Passengers" },
  { num: 3, title: "Coach Class" },
  { num: 4, title: "Fare Summary" },
  { num: 5, title: "Confirm" }
];
const BERTH_OPTIONS = [
  "No Preference",
  "Lower",
  "Middle",
  "Upper",
  "Side Lower",
  "Side Upper",
  "Window"
];
function createEmptyPassenger() {
  return {
    fullName: "",
    age: "",
    gender: "Male",
    berthPreference: "No Preference"
  };
}
function BookingPage() {
  const { trainId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { notify } = useToast();
  const initialPaxCount = Math.min(6, Math.max(1, Number(searchParams.get("passengers")) || 1));
  const initialClass = (searchParams.get("class") || "").toUpperCase();
  const [step, setStep] = useState(1);
  const [train, setTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [journeyDate, setJourneyDate] = useState(searchParams.get("date") || tomorrowISO());
  const [selectedClass, setSelectedClass] = useState(
    ["1A", "2A", "3A", "SL", "2S"].includes(initialClass) ? initialClass : "3A"
  );
  const [passengers, setPassengers] = useState(
    () => Array.from({ length: initialPaxCount }, (_, idx) => ({
      fullName: idx === 0 ? user?.name || "" : "",
      age: "",
      gender: "Male",
      berthPreference: "No Preference"
    }))
  );
  const [stepError, setStepError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  useEffect(() => {
    if (!trainId) return;
    setLoading(true);
    setLoadError("");
    api.get(`/trains/${trainId}`).then((res) => {
      const t = res.data.train;
      setTrain(t);
      if (!t.classes.some((c) => c.code === selectedClass && c.availableSeats > 0)) {
        const firstOpen = t.classes.find((c) => c.availableSeats > 0);
        if (firstOpen) setSelectedClass(firstOpen.code);
      }
    }).catch(() => setLoadError("Unable to load the selected train.")).finally(() => setLoading(false));
  }, [trainId]);
  const activeCoach = useMemo(
    () => train?.classes.find((c) => c.code === selectedClass) || null,
    [train, selectedClass]
  );
  const fareCalc = useMemo(() => {
    const farePerPassenger = activeCoach?.fare || 0;
    const baseAmount = farePerPassenger * passengers.length;
    const serviceCharge = Math.round(passengers.length * 45 + baseAmount * 0.025);
    const totalFare = baseAmount + serviceCharge;
    return { farePerPassenger, baseAmount, serviceCharge, totalFare };
  }, [activeCoach, passengers.length]);
  const updatePassenger = (index, patch) => {
    setPassengers((prev) => prev.map((p, i) => i === index ? { ...p, ...patch } : p));
  };
  const addPassenger = () => {
    if (passengers.length >= 6) return;
    setPassengers((prev) => [...prev, createEmptyPassenger()]);
  };
  const removePassenger = (index) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== index));
  };
  const validateCurrentStep = () => {
    setStepError("");
    if (step === 1) {
      if (!journeyDate || journeyDate < todayISO()) {
        setStepError("Please select today or a future journey date.");
        return false;
      }
      return true;
    }
    if (step === 2) {
      for (let i = 0; i < passengers.length; i++) {
        const p = passengers[i];
        if (p.fullName.trim().length < 2) {
          setStepError(`Passenger ${i + 1}: Please enter a valid full name.`);
          return false;
        }
        const ageNum = Number(p.age);
        if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
          setStepError(`Passenger ${i + 1}: Please enter an age between 1 and 120.`);
          return false;
        }
      }
      return true;
    }
    if (step === 3) {
      if (!activeCoach) {
        setStepError("Please select a coach class.");
        return false;
      }
      if (activeCoach.availableSeats < passengers.length) {
        setStepError(
          `Only ${activeCoach.availableSeats} seat${activeCoach.availableSeats === 1 ? "" : "s"} remain in ${activeCoach.name}. Please choose another class or reduce passengers.`
        );
        return false;
      }
      return true;
    }
    return true;
  };
  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(5, s + 1));
  };
  const handleBack = () => {
    setStepError("");
    setStep((s) => Math.max(1, s - 1));
  };
  const handleConfirm = async () => {
    if (!train || !activeCoach) return;
    setStepError("");
    setSubmitting(true);
    try {
      const res = await api.post("/bookings", {
        trainId: train.id,
        journeyDate,
        coachClass: selectedClass,
        passengers: passengers.map((p) => ({
          fullName: p.fullName.trim(),
          age: Number(p.age),
          gender: p.gender,
          berthPreference: p.berthPreference
        }))
      });
      setConfirmedBooking(res.data.booking);
      notify(`Booking confirmed. PNR ${res.data.booking.pnr} issued.`, "success");
    } catch (err) {
      const msg = extractErrorMessage(err, "Unable to confirm booking.");
      setStepError(msg);
      notify(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };
  if (loading) {
    return /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-[1000px] px-4 py-14 sm:px-6", children: /* @__PURE__ */ jsx("div", { className: "h-72 animate-pulse rounded-xl border border-slate-200 bg-white" }) });
  }
  if (loadError || !train) {
    return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1000px] px-4 py-20 text-center sm:px-6", children: [
      /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold text-[#102A43]", children: "Unable to start booking" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-slate-600", children: loadError || "Train could not be found." }),
      /* @__PURE__ */ jsxs(
        Link,
        {
          to: "/trains",
          className: "mt-6 inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white",
          children: [
            /* @__PURE__ */ jsx(ArrowLeft, { className: "h-4 w-4" }),
            "Return to Search"
          ]
        }
      )
    ] });
  }
  if (confirmedBooking) {
    return /* @__PURE__ */ jsx("div", { className: "min-h-[80vh] bg-[#F5F7FA] px-4 py-12 sm:px-6", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[820px]", children: [
      /* @__PURE__ */ jsxs("div", { className: "no-print mb-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-white p-6 sm:flex-row sm:items-center", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsx(CheckCircle2, { className: "mt-0.5 h-6 w-6 shrink-0 text-emerald-600" }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h1", { className: "font-display text-xl font-bold text-[#102A43]", children: "Ticket confirmed and seats allocated" }),
            /* @__PURE__ */ jsxs("p", { className: "mt-1 text-sm text-slate-600", children: [
              "Your PNR ",
              /* @__PURE__ */ jsx("span", { className: "font-mono font-semibold text-[#102A43]", children: confirmedBooking.pnr }),
              " has been saved to your account."
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/dashboard/bookings",
            className: "rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43] hover:border-[#102A43] whitespace-nowrap",
            children: "View My Bookings"
          }
        )
      ] }),
      /* @__PURE__ */ jsx(TicketCard, { booking: confirmedBooking })
    ] }) });
  }
  return /* @__PURE__ */ jsxs("div", { className: "min-h-[80vh] bg-[#F5F7FA] pb-20", children: [
    /* @__PURE__ */ jsx("div", { className: "border-b border-slate-200 bg-[#102A43] py-8 text-white", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1000px] px-4 sm:px-6", children: [
      /* @__PURE__ */ jsxs(
        Link,
        {
          to: `/trains/${train.id}?date=${journeyDate}`,
          className: "inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white",
          children: [
            /* @__PURE__ */ jsx(ArrowLeft, { className: "h-3.5 w-3.5" }),
            "Back to train details"
          ]
        }
      ),
      /* @__PURE__ */ jsxs("h1", { className: "mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl", children: [
        "Book Ticket \xB7 ",
        train.trainName
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1 font-mono text-xs tabular-nums text-slate-300", children: [
        "Train ",
        train.trainNumber,
        " \xB7 ",
        train.sourceCode,
        " \u2192 ",
        train.destinationCode,
        " \xB7 ",
        train.departureTime,
        " \u2013 ",
        train.arrivalTime
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1000px] px-4 pt-8 sm:px-6", children: [
      /* @__PURE__ */ jsx("ol", { className: "mb-8 grid grid-cols-5 gap-2", "aria-label": "Booking progress", children: STEPS.map((s) => {
        const active = s.num === step;
        const complete = s.num < step;
        return /* @__PURE__ */ jsxs("li", { className: "text-center", children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              className: `mx-auto mb-1.5 h-1.5 w-full rounded-full ${active ? "bg-[#2563EB]" : complete ? "bg-[#102A43]" : "bg-slate-200"}`
            }
          ),
          /* @__PURE__ */ jsxs(
            "span",
            {
              className: `block truncate text-[11px] font-medium sm:text-xs ${active ? "text-[#2563EB]" : complete ? "text-[#102A43]" : "text-slate-400"}`,
              children: [
                s.num,
                ". ",
                s.title
              ]
            }
          )
        ] }, s.num);
      }) }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-slate-200 bg-white p-6 sm:p-8", children: [
        stepError && /* @__PURE__ */ jsx("div", { className: "mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800", children: stepError }),
        step === 1 && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Confirm Train & Journey Date" }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Verify your selected service and departure date before adding passengers." }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6 grid grid-cols-1 gap-6 border-y border-slate-100 py-6 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500", children: "Selected Service" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 font-display text-lg font-semibold text-[#102A43]", children: train.trainName }),
              /* @__PURE__ */ jsxs("p", { className: "font-mono text-xs tabular-nums text-slate-500", children: [
                train.trainNumber,
                " \xB7 ",
                train.type
              ] }),
              /* @__PURE__ */ jsxs("p", { className: "mt-3 text-sm text-slate-700", children: [
                train.source,
                " (",
                train.sourceCode,
                ") \u2192 ",
                train.destination,
                " (",
                train.destinationCode,
                ")"
              ] }),
              /* @__PURE__ */ jsxs("p", { className: "mt-1 font-mono text-xs tabular-nums text-slate-500", children: [
                "Departs ",
                train.departureTime,
                " \xB7 Arrives ",
                train.arrivalTime,
                " \xB7 ",
                train.duration
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { htmlFor: "bk-date", className: "mb-1.5 block text-xs font-medium text-slate-700", children: "Journey Date" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: "bk-date",
                  type: "date",
                  min: todayISO(),
                  value: journeyDate,
                  onChange: (e) => setJourneyDate(e.target.value),
                  className: "h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                }
              ),
              /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs text-slate-500", children: [
                "Operating days: ",
                train.runningDays.join(", ")
              ] })
            ] })
          ] })
        ] }),
        step === 2 && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Passenger Information" }),
              /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Add details for each traveler (up to 6 passengers per booking)." })
            ] }),
            passengers.length < 6 && /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: addPassenger,
                className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#102A43] hover:border-[#2563EB] hover:text-[#2563EB]",
                children: [
                  /* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" }),
                  "Add Passenger"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mt-6 space-y-5 divide-y divide-slate-100", children: passengers.map((p, idx) => /* @__PURE__ */ jsxs("div", { className: idx > 0 ? "pt-5" : "", children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between", children: [
              /* @__PURE__ */ jsxs("span", { className: "text-xs font-semibold text-[#102A43]", children: [
                "Passenger ",
                idx + 1
              ] }),
              passengers.length > 1 && /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => removePassenger(idx),
                  className: "inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800",
                  children: [
                    /* @__PURE__ */ jsx(Trash2, { className: "h-3.5 w-3.5" }),
                    "Remove"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-12", children: [
              /* @__PURE__ */ jsxs("div", { className: "sm:col-span-5", children: [
                /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs text-slate-600", children: "Full Name" }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    value: p.fullName,
                    onChange: (e) => updatePassenger(idx, { fullName: e.target.value }),
                    placeholder: "As shown on ID proof",
                    className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "sm:col-span-2", children: [
                /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs text-slate-600", children: "Age" }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "number",
                    min: 1,
                    max: 120,
                    value: p.age,
                    onChange: (e) => updatePassenger(idx, { age: e.target.value }),
                    placeholder: "Age",
                    className: "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "sm:col-span-2", children: [
                /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs text-slate-600", children: "Gender" }),
                /* @__PURE__ */ jsxs(
                  "select",
                  {
                    value: p.gender,
                    onChange: (e) => updatePassenger(idx, {
                      gender: e.target.value
                    }),
                    className: "h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none",
                    children: [
                      /* @__PURE__ */ jsx("option", { value: "Male", children: "Male" }),
                      /* @__PURE__ */ jsx("option", { value: "Female", children: "Female" }),
                      /* @__PURE__ */ jsx("option", { value: "Other", children: "Other" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "sm:col-span-3", children: [
                /* @__PURE__ */ jsx("label", { className: "mb-1 block text-xs text-slate-600", children: "Berth Preference" }),
                /* @__PURE__ */ jsx(
                  "select",
                  {
                    value: p.berthPreference,
                    onChange: (e) => updatePassenger(idx, {
                      berthPreference: e.target.value
                    }),
                    className: "h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none",
                    children: BERTH_OPTIONS.map((b) => /* @__PURE__ */ jsx("option", { value: b, children: b }, b))
                  }
                )
              ] })
            ] })
          ] }, idx)) })
        ] }),
        step === 3 && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Select Coach Class" }),
          /* @__PURE__ */ jsxs("p", { className: "mt-1 text-sm text-slate-600", children: [
            "Choose from live available categories for ",
            passengers.length,
            " passenger",
            passengers.length === 1 ? "" : "s",
            "."
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2", children: train.classes.map((cls) => {
            const enough = cls.availableSeats >= passengers.length;
            const chosen = selectedClass === cls.code;
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                disabled: !enough,
                onClick: () => setSelectedClass(cls.code),
                className: `flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${!enough ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400" : chosen ? "border-[#2563EB] bg-blue-50/50 text-[#102A43]" : "border-slate-200 bg-white text-[#102A43] hover:border-[#102A43]"}`,
                children: [
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx("p", { className: "font-display text-sm font-semibold", children: cls.name }),
                    /* @__PURE__ */ jsxs(
                      "p",
                      {
                        className: `mt-1 text-xs tabular-nums ${!enough ? "text-rose-600" : cls.availableSeats < 10 ? "text-amber-700" : "text-emerald-700"}`,
                        children: [
                          cls.availableSeats,
                          " of ",
                          cls.totalSeats,
                          " seats available"
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
                    /* @__PURE__ */ jsx("p", { className: "font-mono text-lg font-bold tabular-nums", children: formatCurrency(cls.fare) }),
                    /* @__PURE__ */ jsx("p", { className: "text-[11px] text-slate-500", children: "per passenger" })
                  ] })
                ]
              },
              cls.code
            );
          }) })
        ] }),
        step === 4 && activeCoach && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Fare Summary" }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Review the itemized calculation before proceeding to final confirmation." }),
          /* @__PURE__ */ jsxs("dl", { className: "mt-6 space-y-3 border-y border-slate-100 py-6 text-sm", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
              /* @__PURE__ */ jsx("dt", { className: "text-slate-600", children: "Coach class" }),
              /* @__PURE__ */ jsx("dd", { className: "font-medium text-[#102A43]", children: activeCoach.name })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
              /* @__PURE__ */ jsx("dt", { className: "text-slate-600", children: "Base fare per passenger" }),
              /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums text-[#102A43]", children: formatCurrency(fareCalc.farePerPassenger) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
              /* @__PURE__ */ jsx("dt", { className: "text-slate-600", children: "Number of passengers" }),
              /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums text-[#102A43]", children: passengers.length })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
              /* @__PURE__ */ jsx("dt", { className: "text-slate-600", children: "Base subtotal" }),
              /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums text-[#102A43]", children: formatCurrency(fareCalc.baseAmount) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
              /* @__PURE__ */ jsx("dt", { className: "text-slate-600", children: "Reservation & service charges" }),
              /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums text-[#102A43]", children: formatCurrency(fareCalc.serviceCharge) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-[#102A43]", children: [
              /* @__PURE__ */ jsx("dt", { children: "Total Amount" }),
              /* @__PURE__ */ jsx("dd", { className: "font-mono tabular-nums", children: formatCurrency(fareCalc.totalFare) })
            ] })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-4 text-xs leading-relaxed text-slate-500", children: "Seats are reserved immediately upon confirmation without charging a live payment card in this portal. Cancellation refund figures are policy estimates." })
        ] }),
        step === 5 && activeCoach && /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold text-[#102A43]", children: "Confirm Booking Details" }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-slate-600", children: "Please double-check every passenger name and date before issuing your PNR." }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6 grid grid-cols-1 gap-6 border-y border-slate-100 py-6 md:grid-cols-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "space-y-2 text-sm", children: [
              /* @__PURE__ */ jsx("h3", { className: "font-semibold text-[#102A43]", children: "Journey" }),
              /* @__PURE__ */ jsxs("p", { className: "text-slate-700", children: [
                train.trainName,
                " (",
                train.trainNumber,
                ")"
              ] }),
              /* @__PURE__ */ jsxs("p", { className: "text-slate-600", children: [
                train.source,
                " (",
                train.sourceCode,
                ") \u2192 ",
                train.destination,
                " (",
                train.destinationCode,
                ")"
              ] }),
              /* @__PURE__ */ jsxs("p", { className: "font-mono text-xs tabular-nums text-slate-500", children: [
                "Date: ",
                formatDate(journeyDate),
                " \xB7 ",
                train.departureTime,
                " \u2013 ",
                train.arrivalTime
              ] }),
              /* @__PURE__ */ jsxs("p", { className: "text-slate-700", children: [
                "Class: ",
                activeCoach.name
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-[#102A43]", children: "Passengers" }),
              /* @__PURE__ */ jsx("ul", { className: "mt-2 space-y-1.5 text-sm text-slate-700", children: passengers.map((p, idx) => /* @__PURE__ */ jsxs("li", { children: [
                idx + 1,
                ". ",
                p.fullName,
                " \xB7 ",
                p.age,
                " yrs, ",
                p.gender,
                " \xB7 ",
                p.berthPreference
              ] }, idx)) }),
              /* @__PURE__ */ jsxs("p", { className: "mt-4 font-mono text-lg font-bold tabular-nums text-[#102A43]", children: [
                "Total: ",
                formatCurrency(fareCalc.totalFare)
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-8 flex items-center justify-between gap-4", children: [
          step > 1 ? /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleBack,
              className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#102A43] transition-colors hover:border-[#102A43]",
              children: [
                /* @__PURE__ */ jsx(ArrowLeft, { className: "h-4 w-4" }),
                "Back"
              ]
            }
          ) : /* @__PURE__ */ jsx("span", {}),
          step < 5 ? /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleNext,
              className: "inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]",
              children: [
                "Continue",
                /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4" })
              ]
            }
          ) : /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled: submitting,
              onClick: handleConfirm,
              className: "inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-2.5 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#fbbf24] disabled:opacity-60",
              children: submitting ? "Allocating seats\u2026" : "Confirm Ticket Booking"
            }
          )
        ] })
      ] })
    ] })
  ] });
}
export {
  BookingPage
};
