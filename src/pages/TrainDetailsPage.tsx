import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react';
import { api } from '../lib/api';
import { formatCurrency, tomorrowISO } from '../lib/format';
import type { Train } from '../types';

export function TrainDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const journeyDate = searchParams.get('date') || tomorrowISO();
  const passengers = searchParams.get('passengers') || '1';

  const [train, setTrain] = useState<Train | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    api
      .get<{ train: Train }>(`/trains/${id}`)
      .then((res) => setTrain(res.data.train))
      .catch(() => setError('Train details could not be loaded.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !train) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold text-[#102A43]">Train not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          {error || 'The selected train may no longer be active.'}
        </p>
        <Link
          to="/trains"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Find Trains
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-[#F5F7FA] pb-20">
      <div className="bg-[#102A43] py-10 text-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Link
            to="/trains"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Find Trains
          </Link>

          <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs tabular-nums text-amber-300">
                Train {train.trainNumber} · {train.type}
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {train.trainName}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-200">
                <span>
                  {train.source} ({train.sourceCode}) → {train.destination} ({train.destinationCode})
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {train.duration}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Runs: {train.runningDays.join(', ')}
                </span>
              </div>
            </div>

            <Link
              to={`/book/${train.id}?date=${journeyDate}&passengers=${passengers}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#fbbf24] whitespace-nowrap"
            >
              Book Ticket
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6 lg:px-8">
        {/* Coach Categories & Fare Table */}
        <section>
          <h2 className="font-display text-xl font-semibold text-[#102A43]">
            Coach Classes &amp; Live Availability
          </h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Class</th>
                    <th className="px-5 py-3.5">Code</th>
                    <th className="px-5 py-3.5 text-right">Available Seats</th>
                    <th className="px-5 py-3.5 text-right">Capacity</th>
                    <th className="px-5 py-3.5 text-right">Fare / Passenger</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {train.classes.map((cls) => (
                    <tr key={cls.code} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-[#102A43]">{cls.name}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{cls.code}</td>
                      <td
                        className={`px-5 py-3.5 text-right font-mono tabular-nums font-medium ${
                          cls.availableSeats === 0
                            ? 'text-rose-600'
                            : cls.availableSeats < 10
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {cls.availableSeats === 0 ? 'Sold Out' : cls.availableSeats}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-500">
                        {cls.totalSeats}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#102A43]">
                        {formatCurrency(cls.fare)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {cls.availableSeats > 0 ? (
                          <Link
                            to={`/book/${train.id}?date=${journeyDate}&passengers=${passengers}&class=${cls.code}`}
                            className="inline-flex rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                          >
                            Select {cls.code}
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400">Unavailable</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Full Route Schedule */}
        <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="font-display text-xl font-semibold text-[#102A43]">
              Route &amp; Timetable
            </h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3.5">Station</th>
                      <th className="px-5 py-3.5">Arrival</th>
                      <th className="px-5 py-3.5">Departure</th>
                      <th className="px-5 py-3.5 text-right">Day</th>
                      <th className="px-5 py-3.5 text-right">Distance</th>
                      <th className="px-5 py-3.5 text-right">Platform</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {train.schedule.map((stop, idx) => (
                      <tr key={`${stop.code}-${idx}`} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <span className="font-medium text-[#102A43]">{stop.station}</span>
                          <span className="ml-2 font-mono text-xs text-slate-400">{stop.code}</span>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-700">
                          {stop.arrivalTime}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-700">
                          {stop.departureTime}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500">
                          Day {stop.day}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-600">
                          {stop.distanceKm} km
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500">
                          PF {stop.platform}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <h2 className="font-display text-xl font-semibold text-[#102A43]">
              Onboard Amenities
            </h2>
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6">
              {train.amenities.length > 0 ? (
                <ul className="divide-y divide-slate-100 text-sm text-slate-700">
                  {train.amenities.map((item) => (
                    <li key={item} className="py-2.5 first:pt-0 last:pb-0">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">Standard passenger seating and luggage racks.</p>
              )}

              <div className="mt-6 border-t border-slate-200 pt-5 text-xs leading-relaxed text-slate-500">
                <p className="font-semibold text-[#102A43]">Cancellation policy summary</p>
                <p className="mt-1.5">
                  More than 48h prior: 10% fee. 24–48h prior: 25% fee. Within 24h: 50% fee. Refund
                  amounts are estimated per policy and seats return immediately to live inventory.
                </p>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
