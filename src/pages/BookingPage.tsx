import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { api, extractErrorMessage } from '../lib/api';
import { formatCurrency, formatDate, todayISO, tomorrowISO } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TicketCard } from '../components/TicketCard';
import type { Booking, CoachCode, PassengerInput, Train } from '../types';

const STEPS = [
  { num: 1, title: 'Select Train' },
  { num: 2, title: 'Passengers' },
  { num: 3, title: 'Coach Class' },
  { num: 4, title: 'Fare Summary' },
  { num: 5, title: 'Confirm' },
];

const BERTH_OPTIONS: PassengerInput['berthPreference'][] = [
  'No Preference',
  'Lower',
  'Middle',
  'Upper',
  'Side Lower',
  'Side Upper',
  'Window',
];

function createEmptyPassenger(): PassengerInput {
  return {
    fullName: '',
    age: '',
    gender: 'Male',
    berthPreference: 'No Preference',
  };
}

export function BookingPage() {
  const { trainId } = useParams<{ trainId: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { notify } = useToast();

  const initialPaxCount = Math.min(6, Math.max(1, Number(searchParams.get('passengers')) || 1));
  const initialClass = (searchParams.get('class') || '').toUpperCase() as CoachCode;

  const [step, setStep] = useState(1);
  const [train, setTrain] = useState<Train | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [journeyDate, setJourneyDate] = useState(searchParams.get('date') || tomorrowISO());
  const [selectedClass, setSelectedClass] = useState<CoachCode>(
    ['1A', '2A', '3A', 'SL', '2S'].includes(initialClass) ? initialClass : '3A'
  );
  const [passengers, setPassengers] = useState<PassengerInput[]>(() =>
    Array.from({ length: initialPaxCount }, (_, idx) => ({
      fullName: idx === 0 ? user?.name || '' : '',
      age: '',
      gender: 'Male',
      berthPreference: 'No Preference',
    }))
  );

  const [stepError, setStepError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!trainId) return;
    setLoading(true);
    setLoadError('');
    api
      .get<{ train: Train }>(`/trains/${trainId}`)
      .then((res) => {
        const t = res.data.train;
        setTrain(t);
        if (!t.classes.some((c) => c.code === selectedClass && c.availableSeats > 0)) {
          const firstOpen = t.classes.find((c) => c.availableSeats > 0);
          if (firstOpen) setSelectedClass(firstOpen.code);
        }
      })
      .catch(() => setLoadError('Unable to load the selected train.'))
      .finally(() => setLoading(false));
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

  const updatePassenger = (index: number, patch: Partial<PassengerInput>) => {
    setPassengers((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const addPassenger = () => {
    if (passengers.length >= 6) return;
    setPassengers((prev) => [...prev, createEmptyPassenger()]);
  };

  const removePassenger = (index: number) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== index));
  };

  const validateCurrentStep = (): boolean => {
    setStepError('');
    if (step === 1) {
      if (!journeyDate || journeyDate < todayISO()) {
        setStepError('Please select today or a future journey date.');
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
        setStepError('Please select a coach class.');
        return false;
      }
      if (activeCoach.availableSeats < passengers.length) {
        setStepError(
          `Only ${activeCoach.availableSeats} seat${activeCoach.availableSeats === 1 ? '' : 's'} remain in ${activeCoach.name}. Please choose another class or reduce passengers.`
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
    setStepError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleConfirm = async () => {
    if (!train || !activeCoach) return;
    setStepError('');
    setSubmitting(true);
    try {
      const res = await api.post<{ booking: Booking }>('/bookings', {
        trainId: train.id,
        journeyDate,
        coachClass: selectedClass,
        passengers: passengers.map((p) => ({
          fullName: p.fullName.trim(),
          age: Number(p.age),
          gender: p.gender,
          berthPreference: p.berthPreference,
        })),
      });
      setConfirmedBooking(res.data.booking);
      notify(`Booking confirmed. PNR ${res.data.booking.pnr} issued.`, 'success');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to confirm booking.');
      setStepError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1000px] px-4 py-14 sm:px-6">
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (loadError || !train) {
    return (
      <div className="mx-auto max-w-[1000px] px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-[#102A43]">Unable to start booking</h1>
        <p className="mt-2 text-sm text-slate-600">{loadError || 'Train could not be found.'}</p>
        <Link
          to="/trains"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Search
        </Link>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="min-h-[80vh] bg-[#F5F7FA] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-[820px]">
          <div className="no-print mb-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h1 className="font-display text-xl font-bold text-[#102A43]">
                  Ticket confirmed and seats allocated
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Your PNR <span className="font-mono font-semibold text-[#102A43]">{confirmedBooking.pnr}</span> has been saved to your account.
                </p>
              </div>
            </div>
            <Link
              to="/dashboard/bookings"
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43] hover:border-[#102A43] whitespace-nowrap"
            >
              View My Bookings
            </Link>
          </div>

          <TicketCard booking={confirmedBooking} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-[#F5F7FA] pb-20">
      <div className="border-b border-slate-200 bg-[#102A43] py-8 text-white">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <Link
            to={`/trains/${train.id}?date=${journeyDate}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to train details
          </Link>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Book Ticket · {train.trainName}
          </h1>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-300">
            Train {train.trainNumber} · {train.sourceCode} → {train.destinationCode} · {train.departureTime} – {train.arrivalTime}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1000px] px-4 pt-8 sm:px-6">
        {/* Stepper */}
        <ol className="mb-8 grid grid-cols-5 gap-2" aria-label="Booking progress">
          {STEPS.map((s) => {
            const active = s.num === step;
            const complete = s.num < step;
            return (
              <li key={s.num} className="text-center">
                <div
                  className={`mx-auto mb-1.5 h-1.5 w-full rounded-full ${
                    active ? 'bg-[#2563EB]' : complete ? 'bg-[#102A43]' : 'bg-slate-200'
                  }`}
                />
                <span
                  className={`block truncate text-[11px] font-medium sm:text-xs ${
                    active ? 'text-[#2563EB]' : complete ? 'text-[#102A43]' : 'text-slate-400'
                  }`}
                >
                  {s.num}. {s.title}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          {stepError && (
            <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {stepError}
            </div>
          )}

          {/* Step 1: Select Train & Date */}
          {step === 1 && (
            <div>
              <h2 className="font-display text-xl font-semibold text-[#102A43]">
                Confirm Train &amp; Journey Date
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Verify your selected service and departure date before adding passengers.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 border-y border-slate-100 py-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Selected Service</p>
                  <p className="mt-1 font-display text-lg font-semibold text-[#102A43]">
                    {train.trainName}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-slate-500">
                    {train.trainNumber} · {train.type}
                  </p>
                  <p className="mt-3 text-sm text-slate-700">
                    {train.source} ({train.sourceCode}) → {train.destination} ({train.destinationCode})
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
                    Departs {train.departureTime} · Arrives {train.arrivalTime} · {train.duration}
                  </p>
                </div>

                <div>
                  <label htmlFor="bk-date" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Journey Date
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    min={todayISO()}
                    value={journeyDate}
                    onChange={(e) => setJourneyDate(e.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Operating days: {train.runningDays.join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Passenger Information */}
          {step === 2 && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#102A43]">
                    Passenger Information
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Add details for each traveler (up to 6 passengers per booking).
                  </p>
                </div>
                {passengers.length < 6 && (
                  <button
                    type="button"
                    onClick={addPassenger}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#102A43] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Passenger
                  </button>
                )}
              </div>

              <div className="mt-6 space-y-5 divide-y divide-slate-100">
                {passengers.map((p, idx) => (
                  <div key={idx} className={idx > 0 ? 'pt-5' : ''}>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#102A43]">
                        Passenger {idx + 1}
                      </span>
                      {passengers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePassenger(idx)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label className="mb-1 block text-xs text-slate-600">Full Name</label>
                        <input
                          value={p.fullName}
                          onChange={(e) => updatePassenger(idx, { fullName: e.target.value })}
                          placeholder="As shown on ID proof"
                          className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs text-slate-600">Age</label>
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={p.age}
                          onChange={(e) => updatePassenger(idx, { age: e.target.value })}
                          placeholder="Age"
                          className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs text-slate-600">Gender</label>
                        <select
                          value={p.gender}
                          onChange={(e) =>
                            updatePassenger(idx, {
                              gender: e.target.value as PassengerInput['gender'],
                            })
                          }
                          className="h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-xs text-slate-600">
                          Berth Preference
                        </label>
                        <select
                          value={p.berthPreference}
                          onChange={(e) =>
                            updatePassenger(idx, {
                              berthPreference: e.target.value as PassengerInput['berthPreference'],
                            })
                          }
                          className="h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
                        >
                          {BERTH_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Select Coach Class */}
          {step === 3 && (
            <div>
              <h2 className="font-display text-xl font-semibold text-[#102A43]">
                Select Coach Class
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Choose from live available categories for {passengers.length} passenger
                {passengers.length === 1 ? '' : 's'}.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {train.classes.map((cls) => {
                  const enough = cls.availableSeats >= passengers.length;
                  const chosen = selectedClass === cls.code;
                  return (
                    <button
                      key={cls.code}
                      type="button"
                      disabled={!enough}
                      onClick={() => setSelectedClass(cls.code)}
                      className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                        !enough
                          ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                          : chosen
                            ? 'border-[#2563EB] bg-blue-50/50 text-[#102A43]'
                            : 'border-slate-200 bg-white text-[#102A43] hover:border-[#102A43]'
                      }`}
                    >
                      <div>
                        <p className="font-display text-sm font-semibold">{cls.name}</p>
                        <p
                          className={`mt-1 text-xs tabular-nums ${
                            !enough
                              ? 'text-rose-600'
                              : cls.availableSeats < 10
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}
                        >
                          {cls.availableSeats} of {cls.totalSeats} seats available
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg font-bold tabular-nums">
                          {formatCurrency(cls.fare)}
                        </p>
                        <p className="text-[11px] text-slate-500">per passenger</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Fare Summary */}
          {step === 4 && activeCoach && (
            <div>
              <h2 className="font-display text-xl font-semibold text-[#102A43]">Fare Summary</h2>
              <p className="mt-1 text-sm text-slate-600">
                Review the itemized calculation before proceeding to final confirmation.
              </p>

              <dl className="mt-6 space-y-3 border-y border-slate-100 py-6 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Coach class</dt>
                  <dd className="font-medium text-[#102A43]">{activeCoach.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Base fare per passenger</dt>
                  <dd className="font-mono tabular-nums text-[#102A43]">
                    {formatCurrency(fareCalc.farePerPassenger)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Number of passengers</dt>
                  <dd className="font-mono tabular-nums text-[#102A43]">{passengers.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Base subtotal</dt>
                  <dd className="font-mono tabular-nums text-[#102A43]">
                    {formatCurrency(fareCalc.baseAmount)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Reservation &amp; service charges</dt>
                  <dd className="font-mono tabular-nums text-[#102A43]">
                    {formatCurrency(fareCalc.serviceCharge)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-[#102A43]">
                  <dt>Total Amount</dt>
                  <dd className="font-mono tabular-nums">{formatCurrency(fareCalc.totalFare)}</dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Seats are reserved immediately upon confirmation without charging a live payment
                card in this portal. Cancellation refund figures are policy estimates.
              </p>
            </div>
          )}

          {/* Step 5: Confirm Booking */}
          {step === 5 && activeCoach && (
            <div>
              <h2 className="font-display text-xl font-semibold text-[#102A43]">
                Confirm Booking Details
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Please double-check every passenger name and date before issuing your PNR.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 border-y border-slate-100 py-6 md:grid-cols-2">
                <div className="space-y-2 text-sm">
                  <h3 className="font-semibold text-[#102A43]">Journey</h3>
                  <p className="text-slate-700">
                    {train.trainName} ({train.trainNumber})
                  </p>
                  <p className="text-slate-600">
                    {train.source} ({train.sourceCode}) → {train.destination} ({train.destinationCode})
                  </p>
                  <p className="font-mono text-xs tabular-nums text-slate-500">
                    Date: {formatDate(journeyDate)} · {train.departureTime} – {train.arrivalTime}
                  </p>
                  <p className="text-slate-700">Class: {activeCoach.name}</p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#102A43]">Passengers</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {passengers.map((p, idx) => (
                      <li key={idx}>
                        {idx + 1}. {p.fullName} · {p.age} yrs, {p.gender} · {p.berthPreference}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 font-mono text-lg font-bold tabular-nums text-[#102A43]">
                    Total: {formatCurrency(fareCalc.totalFare)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#102A43] transition-colors hover:border-[#102A43]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-2.5 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#fbbf24] disabled:opacity-60"
              >
                {submitting ? 'Allocating seats…' : 'Confirm Ticket Booking'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
