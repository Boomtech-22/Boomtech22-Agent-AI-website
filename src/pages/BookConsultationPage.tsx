import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ExternalLink } from 'lucide-react';
import type { CmsContent } from '../types/agency.ts';
import { trackConversionEvent } from '../utils/analytics.ts';
import { sanitizeExternalUrl } from '../utils/sanitizeUrl.ts';
import { usePageSEO } from '../utils/seo.ts';

interface BookConsultationPageProps {
  cms: CmsContent;
}

const HELP_TOPICS = [
  'New Website',
  'Website Redesign',
  'WordPress Development',
  'Landing Page Design',
  'SEO',
  'Local SEO',
  'Google Business Profile Optimization',
  'Google Ads',
  'Full Growth System (Website + SEO + Ads)',
  'Not Sure Yet',
];

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
];

export const BookConsultationPage: React.FC<BookConsultationPageProps> = ({ cms }) => {
  const [form, setForm] = useState({
    name: '',
    business: '',
    email: '',
    phone: '',
    website: '',
    service: 'New Website',
    preferredDate: '',
    preferredTime: '10:30 AM',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const safeCalendarUrl = sanitizeExternalUrl(cms.settings.bookingCalendarUrl);

  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Book Consultation',
            item: `${origin}/book-consultation`,
          },
        ],
      },
    ];
  }, []);

  usePageSEO({
    title: 'Book a Free Consultation | Boomtech22 Agency',
    description:
      'Schedule a free 30-minute consultation with Boomtech22 Agency to discuss your website, SEO, Google Ads, or digital growth strategy.',
    path: '/book-consultation',
    schemas,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          budget: 'Consultation',
          leadSource: 'Consultation Booking',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Please review your details and try again.');
      } else {
        setSubmitted(true);
        trackConversionEvent('consultation_booking', {
          service: form.service,
          preferredDate: form.preferredDate || 'flexible',
        });
      }
    } catch {
      setError('Network error while booking your consultation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#94631A]">
            Free 30-Minute Strategy Call
          </p>
          <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-tight text-slate-900">
            Let&apos;s Talk About Your Business.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Book a free 30-minute consultation to discuss your website, SEO, Google Ads or digital marketing goals.
          </p>
        </div>

        {safeCalendarUrl && (
          <div className="bg-[#090A0D] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[#D4A24E] shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium">
                Prefer picking a live slot directly on our calendar?
              </span>
            </div>
            <a
              href={safeCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Live Calendar</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {submitted ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 space-y-4">
            <CheckCircle2 className="w-8 h-8 text-[#94631A]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-slate-900">Consultation Request Received</h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Your consultation request has been received. We&apos;ll confirm your appointment shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setForm({
                  name: '',
                  business: '',
                  email: '',
                  phone: '',
                  website: '',
                  service: 'New Website',
                  preferredDate: '',
                  preferredTime: '10:30 AM',
                  message: '',
                });
              }}
              className="text-sm font-semibold text-[#94631A] hover:text-[#090A0D]"
            >
              Book another consultation
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 space-y-5"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="book-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="book-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>
              <div>
                <label htmlFor="book-business" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Business Name
                </label>
                <input
                  id="book-business"
                  type="text"
                  value={form.business}
                  onChange={(e) => setForm({ ...form, business: e.target.value })}
                  placeholder="Your company name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="book-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email *
                </label>
                <input
                  id="book-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@company.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>
              <div>
                <label htmlFor="book-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Phone
                </label>
                <input
                  id="book-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="book-website" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Website
                </label>
                <input
                  id="book-website"
                  type="url"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://yourwebsite.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>
              <div>
                <label htmlFor="book-help" className="block text-sm font-medium text-slate-700 mb-1.5">
                  What would you like help with?
                </label>
                <select
                  id="book-help"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#090A0D]"
                >
                  {HELP_TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="book-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Preferred Date
                </label>
                <input
                  id="book-date"
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                />
              </div>
              <div>
                <label htmlFor="book-time" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Preferred Time
                </label>
                <select
                  id="book-time"
                  value={form.preferredTime}
                  onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#090A0D]"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="book-notes" className="block text-sm font-medium text-slate-700 mb-1.5">
                Additional Information
              </label>
              <textarea
                id="book-notes"
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share a brief overview of your business, goals, or current challenges..."
                className="w-full p-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto h-12 inline-flex items-center justify-center px-8 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Submitting Booking...' : 'Book Consultation'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
