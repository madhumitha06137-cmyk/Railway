import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';

const TERMINAL_IMG = '/src/assets/images/dest_metro_terminal_1798024039165.jpg';
const COACH_IMG = '/src/assets/images/coach_first_class_1798024042056.jpg';

export function AboutPage() {
  return (
    <div className="bg-[#F5F7FA] pb-20">
      <section className="bg-[#102A43] py-16 text-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h1 className="font-display max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            About RailReserve
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            RailReserve is a modern railway reservation and operations platform designed to keep
            route discovery, seat allocation, and journey management fast and transparent.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-2">
          <div className="flex flex-col justify-center">
            <h2 className="font-display text-2xl font-bold text-[#102A43]">
              Built around reliable seat inventory
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every reservation placed through RailReserve runs through an atomic server-side
              transaction. Available coach capacity is verified and reduced at confirmation time,
              and cancelled PNRs immediately restore released seats back to public inventory.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Administrators manage active routes, coach classes, timetables, customer records, and
              cancellation trends from a dedicated operations console protected by role-based
              access control.
            </p>
            <div className="mt-8">
              <Link
                to="/trains"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                Browse Live Routes
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <SafeImage
              src={TERMINAL_IMG}
              alt="Modern railway terminal concourse with express trains"
              fallbackLabel="RailReserve Network Terminal"
              className="h-80 w-full object-cover lg:h-full"
            />
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-2">
          <div className="order-2 overflow-hidden rounded-xl border border-slate-200 bg-white lg:order-1">
            <SafeImage
              src={COACH_IMG}
              alt="Comfortable first-class passenger cabin overlooking countryside"
              fallbackLabel="First-Class Cabin Experience"
              className="h-80 w-full object-cover lg:h-full"
            />
          </div>

          <div className="order-1 flex flex-col justify-center lg:order-2">
            <h2 className="font-display text-2xl font-bold text-[#102A43]">
              Clear policies across every coach class
            </h2>
            <dl className="mt-6 space-y-5 border-t border-slate-200 pt-6 text-sm">
              <div>
                <dt className="font-semibold text-[#102A43]">Five travel categories</dt>
                <dd className="mt-1 text-slate-600">
                  AC First Class (1A), AC 2 Tier (2A), AC 3 Tier (3A), Sleeper (SL), and Second
                  Sitting (2S) with itemized fares shown upfront.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#102A43]">Printable PNR e-tickets</dt>
                <dd className="mt-1 text-slate-600">
                  Confirmed bookings generate a unique PNR reference and allocated seat codes ready
                  to print or download offline.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#102A43]">Transparent cancellation terms</dt>
                <dd className="mt-1 text-slate-600">
                  More than 48h prior: 10% fee · 24–48h prior: 25% fee · Under 24h: 50% fee.
                  Estimated refund calculations are recorded with every cancellation.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
