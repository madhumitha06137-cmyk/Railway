import { Download, Printer } from 'lucide-react';
import { downloadTicketText, formatCurrency, formatDate } from '../lib/format';
import type { Booking } from '../types';

interface TicketCardProps {
  booking: Booking;
  showActions?: boolean;
}

export function buildTicketPlainText(booking: Booking): string {
  const lines = [
    '====================================================',
    '             RAILRESERVE E-TICKET                   ',
    '====================================================',
    `PNR Number       : ${booking.pnr}`,
    `Status           : ${booking.status}`,
    `Booked On        : ${formatDate(booking.bookedAt)}`,
    '----------------------------------------------------',
    `Train            : ${booking.trainName} (${booking.trainNumber})`,
    `From             : ${booking.source} (${booking.sourceCode}) - ${booking.departureTime}`,
    `To               : ${booking.destination} (${booking.destinationCode}) - ${booking.arrivalTime}`,
    `Journey Date     : ${formatDate(booking.journeyDate)}`,
    `Duration         : ${booking.duration}`,
    `Coach Class      : ${booking.coachClassName}`,
    '----------------------------------------------------',
    'PASSENGERS',
    ...booking.passengers.map(
      (p, i) =>
        `  ${i + 1}. ${p.fullName} | ${p.age} yrs, ${p.gender} | Seat: ${p.seatNumber} (${p.berthPreference})`
    ),
    '----------------------------------------------------',
    `Base Fare        : ${formatCurrency(booking.baseAmount)} (${booking.passengers.length} x ${formatCurrency(booking.farePerPassenger)})`,
    `Service Charges  : ${formatCurrency(booking.serviceCharge)}`,
    `Total Fare       : ${formatCurrency(booking.totalFare)}`,
  ];

  if (booking.status === 'Cancelled') {
    lines.push(
      '----------------------------------------------------',
      `Cancelled On     : ${formatDate(booking.cancelledAt || '')}`,
      `Reason           : ${booking.cancellationReason || '—'}`,
      `Cancellation Fee : ${formatCurrency(booking.cancellationFee || 0)}`,
      `Estimated Refund : ${formatCurrency(booking.estimatedRefund || 0)} (policy estimate)`
    );
  }

  lines.push(
    '====================================================',
    'Note: Cancellation refund figures are policy estimates',
    'and are not live bank refunds without a payment gateway.',
    '===================================================='
  );
  return lines.join('\n');
}

export function TicketCard({ booking, showActions = true }: TicketCardProps) {
  const statusTextColor =
    booking.status === 'Confirmed'
      ? 'text-emerald-700'
      : booking.status === 'Cancelled'
        ? 'text-rose-700'
        : 'text-slate-700';

  return (
    <div className="print-ticket overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Header Band */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#102A43] px-6 py-4 text-white">
        <div>
          <p className="font-display text-lg font-bold tracking-tight">RailReserve E-Ticket</p>
          <p className="text-xs text-slate-300">
            Issued {formatDate(booking.bookedAt)} · {booking.coachClassName}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-300">PNR Number</p>
          <p className="font-mono text-xl font-bold tracking-wide tabular-nums text-amber-300">
            {booking.pnr}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#102A43]">
              {booking.trainName}
            </h3>
            <p className="font-mono text-xs tabular-nums text-slate-500">
              Train {booking.trainNumber} · Journey Date: {formatDate(booking.journeyDate)}
            </p>
          </div>
          <span className={`text-sm font-semibold ${statusTextColor}`}>{booking.status}</span>
        </div>

        {/* Route */}
        <div className="grid grid-cols-3 items-center gap-4 border-b border-slate-100 py-5">
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-[#102A43]">
              {booking.departureTime}
            </p>
            <p className="text-sm font-medium text-[#102A43]">{booking.source}</p>
            <p className="font-mono text-xs text-slate-500">{booking.sourceCode}</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-medium tabular-nums text-slate-500">{booking.duration}</p>
            <div className="mx-auto my-2 h-px w-full max-w-[140px] bg-slate-300" />
            <p className="font-mono text-xs text-slate-500">{booking.coachClass}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl font-bold tabular-nums text-[#102A43]">
              {booking.arrivalTime}
            </p>
            <p className="text-sm font-medium text-[#102A43]">{booking.destination}</p>
            <p className="font-mono text-xs text-slate-500">{booking.destinationCode}</p>
          </div>
        </div>

        {/* Passengers */}
        <div className="py-5">
          <h4 className="text-xs font-semibold text-slate-500">Passenger Manifest</h4>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Passenger</th>
                  <th className="py-2 pr-4">Age / Gender</th>
                  <th className="py-2 pr-4">Berth Preference</th>
                  <th className="py-2 text-right">Allocated Seat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {booking.passengers.map((p, idx) => (
                  <tr key={`${p.fullName}-${idx}`}>
                    <td className="py-2.5 pr-4 font-medium text-[#102A43]">{p.fullName}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-slate-600">
                      {p.age} · {p.gender}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">{p.berthPreference}</td>
                    <td className="py-2.5 text-right font-mono font-semibold text-[#102A43]">
                      {p.seatNumber}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fare Summary */}
        <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
          <div className="text-xs leading-relaxed text-slate-500">
            <p className="font-semibold text-[#102A43]">Holder: {booking.userName}</p>
            <p>{booking.userEmail}</p>
            {booking.status === 'Cancelled' && (
              <div className="mt-3 space-y-1 text-rose-800">
                <p>Cancelled: {formatDate(booking.cancelledAt || '')}</p>
                <p>Reason: {booking.cancellationReason}</p>
                <p className="font-mono tabular-nums">
                  Cancellation fee: {formatCurrency(booking.cancellationFee || 0)} · Estimated
                  refund: {formatCurrency(booking.estimatedRefund || 0)}
                </p>
              </div>
            )}
          </div>

          <dl className="space-y-1.5 text-sm sm:ml-auto sm:w-64">
            <div className="flex justify-between text-slate-600">
              <dt>
                Base fare ({booking.passengers.length} × {formatCurrency(booking.farePerPassenger)})
              </dt>
              <dd className="font-mono tabular-nums">{formatCurrency(booking.baseAmount)}</dd>
            </div>
            <div className="flex justify-between text-slate-600">
              <dt>Service charges</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(booking.serviceCharge)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-[#102A43]">
              <dt>Total Fare</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(booking.totalFare)}</dd>
            </div>
          </dl>
        </div>

        {showActions && (
          <div className="no-print mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102A43] transition-colors hover:border-[#102A43]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Ticket
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTicketText(buildTicketPlainText(booking), `RailReserve-${booking.pnr}.txt`)
              }
              className="inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Ticket
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
