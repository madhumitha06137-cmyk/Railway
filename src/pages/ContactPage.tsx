import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, Phone, MapPin, Clock } from 'lucide-react';
import { api, extractErrorMessage } from '../lib/api';
import { useToast } from '../context/ToastContext';

export function ContactPage() {
  const { notify } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/contact', { name, email, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      notify('Your inquiry has been submitted to our passenger desk.', 'success');
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to send your message. Please verify all fields.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F5F7FA] pb-20">
      <section className="bg-[#102A43] py-14 text-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Contact RailReserve
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
            Questions about group reservations, PNR modifications, or timetable updates? Reach our
            passenger support desk directly.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-xl font-semibold text-[#102A43]">
              Passenger Support Channels
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Our operations team responds to submitted inquiries during daily service hours.
            </p>

            <dl className="mt-8 space-y-6 border-t border-slate-200 pt-8 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <dt className="font-semibold text-[#102A43]">Email</dt>
                  <dd className="mt-0.5 text-slate-600">support@railreserve.in</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <dt className="font-semibold text-[#102A43]">Helpline</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-slate-600">+91 1800 419 7245</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <dt className="font-semibold text-[#102A43]">Head Office</dt>
                  <dd className="mt-0.5 text-slate-600">
                    Central Railway Concourse, Connaught Place, New Delhi 110001
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <dt className="font-semibold text-[#102A43]">Hours</dt>
                  <dd className="mt-0.5 text-slate-600">Monday – Sunday · 06:00 to 22:00 IST</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <h3 className="mt-4 font-display text-xl font-semibold text-[#102A43]">
                    Message received
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    Thank you for contacting RailReserve. Our passenger desk has logged your message
                    and will follow up at the email provided.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-[#102A43] hover:border-[#102A43]"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-display text-xl font-semibold text-[#102A43]">
                    Send an inquiry
                  </h2>

                  {error && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-slate-700">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-slate-700">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium text-slate-700">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Group reservation query or PNR support"
                      className="h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-slate-700">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help with your journey?"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                  >
                    {submitting ? 'Sending…' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
