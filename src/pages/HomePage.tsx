import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeftRight, Search, Calendar, Users, MapPin } from 'lucide-react';
import { api } from '../lib/api';
import { formatCurrency, todayISO, tomorrowISO, totalSeatsAvailable } from '../lib/format';
import { SafeImage } from '../components/SafeImage';
import type { Train } from '../types';

const HERO_IMAGE = '/src/assets/images/hero_express_train_1798024040059.jpg';
const DEST_COASTAL = '/src/assets/images/dest_coastal_express_1798024040386.jpg';
const DEST_MOUNTAIN = '/src/assets/images/dest_mountain_pass_1798024041351.jpg';
const DEST_TERMINAL = '/src/assets/images/dest_metro_terminal_1798024039165.jpg';
const COACH_INTERIOR = '/src/assets/images/coach_first_class_1798024042056.jpg';

const POPULAR_DESTINATIONS = [
  {
    title: 'Konkan Coast & Goa',
    route: 'Mumbai Central → Madgaon Goa',
    from: 'Mumbai Central',
    to: 'Madgaon Goa',
    meta: '8h 20m · Daily departures',
    image: DEST_COASTAL,
    span: 'lg:col-span-2',
  },
  {
    title: 'Deccan & Aravalli Hills',
    route: 'Jaipur Junction → Udaipur City',
    from: 'Jaipur Junction',
    to: 'Udaipur City',
    meta: '7h 15m · Scenic express',
    image: DEST_MOUNTAIN,
    span: 'lg:col-span-1',
  },
  {
    title: 'National Rail Concourses',
    route: 'New Delhi → Mumbai Central',
    from: 'New Delhi',
    to: 'Mumbai Central',
    meta: '15h 40m · Overnight Rajdhani',
    image: DEST_TERMINAL,
    span: 'lg:col-span-1',
  },
  {
    title: 'Executive First-Class Suites',
    route: 'Bengaluru City → Chennai Central',
    from: 'Bengaluru City',
    to: 'Chennai Central',
    meta: '4h 25m · High-speed chair',
    image: COACH_INTERIOR,
    span: 'lg:col-span-2',
  },
];

const BOOKING_STEPS = [
  {
    num: '01',
    title: 'Search live corridors',
    desc: 'Enter your origin, destination, and journey date to inspect schedules, coach categories, and remaining seat counts.',
  },
  {
    num: '02',
    title: 'Enter passenger preferences',
    desc: 'Add up to six travelers with age, gender, and optional lower, upper, or window berth preferences.',
  },
  {
    num: '03',
    title: 'Pick your coach class',
    desc: 'Compare transparent fares across AC First Class (1A), AC 2 Tier (2A), AC 3 Tier (3A), Sleeper (SL), and Second Sitting (2S).',
  },
  {
    num: '04',
    title: 'Receive instant PNR & ticket',
    desc: 'Seats are allocated atomically against live capacity, issuing a printable and downloadable ticket immediately.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Booking our team trip from Bengaluru to Chennai took under three minutes, and having exact coach seats allocated before arrival removed every platform scramble.',
    name: 'Ananya Nair',
    role: 'Operations Lead, Kaveri Logistics',
  },
  {
    quote:
      'When my conference moved back a week, cancelling by PNR updated the refund estimate and released the berth immediately with a clear confirmation record.',
    name: 'Rohan Deshmukh',
    role: 'Civil Engineer, Pune',
  },
  {
    quote:
      'Comparing Sleeper and 3A fares side by side without clutter makes planning overnight journeys between New Delhi and Kolkata genuinely straightforward.',
    name: 'Meera Chatterjee',
    role: 'Independent Architect, Kolkata',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [stations, setStations] = useState<string[]>([]);
  const [featuredTrains, setFeaturedTrains] = useState<Train[]>([]);
  const [loadingTrains, setLoadingTrains] = useState(true);

  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [journeyDate, setJourneyDate] = useState(tomorrowISO());
  const [passengers, setPassengers] = useState('1');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get<{ stations: string[] }>('/stations'),
      api.get<{ trains: Train[] }>('/trains?featured=true'),
    ])
      .then(([stRes, trRes]) => {
        if (!active) return;
        setStations(stRes.data.stations || []);
        setFeaturedTrains(trRes.data.trains || []);
      })
      .catch(() => {
        if (!active) return;
        setFeaturedTrains([]);
      })
      .finally(() => {
        if (active) setLoadingTrains(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSwap = () => {
    setSource(destination);
    setDestination(source);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (source.trim()) params.set('source', source.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    if (journeyDate) params.set('date', journeyDate);
    if (passengers) params.set('passengers', passengers);
    navigate(`/trains?${params.toString()}`);
  };

  return (
    <div className="bg-[#F5F7FA]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#102A43]">
        <div className="absolute inset-0 overflow-hidden">
          <SafeImage
            src={HERO_IMAGE}
            alt="High-speed passenger train gliding across a sunlit viaduct"
            fallbackLabel="RailReserve Express Network"
            className="hero-photo-motion h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="hero-speed-sheen pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B1F33]/92 via-[#102A43]/74 to-[#102A43]/24"
          />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-4 pt-20 pb-28 sm:px-6 lg:px-8 lg:pt-28 lg:pb-32">
          <div className="max-w-2xl">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] font-bold tracking-tight text-white">
              Your Journey Begins with RailReserve
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Discover destinations, book train tickets, and manage your journeys with ease.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/trains"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#fbbf24]"
              >
                Explore All Trains
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/bookings"
                className="inline-flex items-center text-sm font-medium text-white/90 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white"
              >
                Manage PNR Booking
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Elevated Search Bar Strip */}
      <section className="relative z-10 mx-auto -mt-14 max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSearchSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-lg shadow-[#102A43]/8 sm:p-6"
          aria-label="Search train journeys"
        >
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
            <div className="md:col-span-3">
              <label htmlFor="hero-from" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                From Station
              </label>
              <input
                id="hero-from"
                list="station-options"
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. New Delhi"
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#102A43] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div className="hidden justify-center pb-1.5 md:col-span-1 md:flex">
              <button
                type="button"
                onClick={handleSwap}
                title="Swap stations"
                aria-label="Swap origin and destination stations"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="hero-to" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" />
                To Station
              </label>
              <input
                id="hero-to"
                list="station-options"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Mumbai Central"
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#102A43] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="hero-date" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                Journey Date
              </label>
              <input
                id="hero-date"
                type="date"
                min={todayISO()}
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div className="md:col-span-1">
              <label htmlFor="hero-pax" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Users className="h-3.5 w-3.5 text-slate-500" />
                Pax
              </label>
              <select
                id="hero-pax"
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm tabular-nums text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                <Search className="h-4 w-4" />
                Search Trains
              </button>
            </div>
          </div>

          <datalist id="station-options">
            {stations.map((st) => (
              <option key={st} value={st} />
            ))}
          </datalist>
        </form>
      </section>

      {/* Featured Trains Section */}
      <section className="mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl">
              Featured Express Services
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              High-demand intercity and overnight corridors with live coach availability.
            </p>
          </div>
          <Link
            to="/trains"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            View all departures
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingTrains ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : featuredTrains.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No featured trains available right now.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {featuredTrains.slice(0, 4).map((train) => {
              const seatsLeft = totalSeatsAvailable(train.classes);
              return (
                <article
                  key={train.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-shadow duration-200 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#102A43]">
                        {train.trainName}
                      </h3>
                      <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                        {train.trainNumber} · {train.type}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-3 items-center gap-2 border-y border-slate-100 py-4">
                      <div>
                        <p className="font-mono text-xl font-semibold tabular-nums text-[#102A43]">
                          {train.departureTime}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {train.source} ({train.sourceCode})
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-medium tabular-nums text-slate-500">
                          {train.duration}
                        </p>
                        <div className="mx-auto mt-1.5 h-px w-full max-w-[120px] bg-slate-300" />
                        <p className="mt-1 text-[11px] tabular-nums text-slate-400">
                          {train.distanceKm} km
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xl font-semibold tabular-nums text-[#102A43]">
                          {train.arrivalTime}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {train.destination} ({train.destinationCode})
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span>Classes: {train.classes.map((c) => c.code).join(' · ')}</span>
                      <span aria-hidden="true">/</span>
                      <span className="tabular-nums font-medium text-emerald-700">
                        {seatsLeft} seats open
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4 pt-1">
                    <div>
                      <p className="text-[11px] text-slate-500">Starting from</p>
                      <p className="font-mono text-lg font-semibold tabular-nums text-[#102A43]">
                        {formatCurrency(train.baseFare)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/trains/${train.id}?date=${journeyDate}`}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43] transition-colors hover:border-[#102A43] whitespace-nowrap"
                      >
                        View Details
                      </Link>
                      <Link
                        to={`/book/${train.id}?date=${journeyDate}&passengers=${passengers}`}
                        className="rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB] whitespace-nowrap"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Popular Destinations (Asymmetric Editorial Grid) */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl">
              Popular Destinations
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Select a corridor to jump straight to live departures and available coach classes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {POPULAR_DESTINATIONS.map((dest) => (
              <Link
                key={dest.title}
                to={`/trains?source=${encodeURIComponent(dest.from)}&destination=${encodeURIComponent(dest.to)}&date=${journeyDate}`}
                className={`group relative overflow-hidden rounded-xl ${dest.span} h-72 sm:h-80`}
              >
                <SafeImage
                  src={dest.image}
                  alt={dest.title}
                  fallbackLabel={dest.route}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B1F33]/90 via-[#0B1F33]/35 to-transparent"
                />
                <div className="absolute right-0 bottom-0 left-0 p-6 text-white">
                  <p className="text-xs font-medium text-slate-200">{dest.meta}</p>
                  <h3 className="mt-1 font-display text-xl font-bold">{dest.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-200">
                    {dest.route}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose RailReserve + Booking Process */}
      <section className="mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl">
              Built for predictable rail reservations
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              RailReserve connects passengers directly to live seat inventories, eliminating
              duplicate bookings and confusing fare tables.
            </p>
            <dl className="mt-8 space-y-6 border-t border-slate-200 pt-8">
              <div>
                <dt className="font-display text-sm font-semibold text-[#102A43]">
                  Atomic seat protection
                </dt>
                <dd className="mt-1 text-sm text-slate-600">
                  Every booking verifies and decrements coach availability in a single server
                  transaction so confirmed tickets never exceed capacity.
                </dd>
              </div>
              <div>
                <dt className="font-display text-sm font-semibold text-[#102A43]">
                  Clear fare breakdown
                </dt>
                <dd className="mt-1 text-sm text-slate-600">
                  Base coach fare, passenger count, and reservation charges are itemized before you
                  confirm your ticket.
                </dd>
              </div>
              <div>
                <dt className="font-display text-sm font-semibold text-[#102A43]">
                  Self-service PNR cancellation
                </dt>
                <dd className="mt-1 text-sm text-slate-600">
                  Cancel eligible upcoming journeys using your PNR to immediately release seats back
                  to the network and calculate your estimated refund.
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-display text-xl font-semibold text-[#102A43]">
              How booking works
            </h3>
            <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {BOOKING_STEPS.map((step) => (
                <div key={step.num} className="grid grid-cols-1 gap-2 p-6 sm:grid-cols-12 sm:gap-6">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#2563EB] sm:col-span-2">
                    {step.num}.
                  </span>
                  <div className="sm:col-span-10">
                    <h4 className="font-display text-base font-semibold text-[#102A43]">
                      {step.title}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#102A43] sm:text-3xl">
              From frequent passengers
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Experiences shared by commuters, families, and operations teams booking with RailReserve.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure key={item.name} className="flex flex-col justify-between border-t border-slate-200 pt-6">
                <blockquote className="text-sm leading-relaxed text-slate-700">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6">
                  <p className="font-display text-sm font-semibold text-[#102A43]">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
