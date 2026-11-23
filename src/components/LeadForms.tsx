import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import type { AgencySettings } from '../types/agency.ts';
import { trackConversionEvent } from '../utils/analytics.ts';
import { sanitizeExternalUrl } from '../utils/sanitizeUrl.ts';

interface AuditFormProps {
  onSuccess?: () => void;
}

const AUDIT_OPTIONS = [
  'New Website',
  'Website Redesign',
  'SEO',
  'Google Ads',
  'Local SEO',
  'Landing Page',
  'Not Sure Yet',
];

export const AuditForm: React.FC<AuditFormProps> = ({ onSuccess }) => {
  const [form, setForm] = useState({
    name: '',
    business: '',
    website: '',
    email: '',
    phone: '',
    service: 'New Website',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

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
          budget: 'Free Website Audit',
          message: `Free website and online visibility review requested for ${form.service}.`,
          leadSource: 'Free Website Audit',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Unable to submit your audit request. Please check your details.');
      } else {
        setSubmitted(true);
        trackConversionEvent('audit_request', { service: form.service });
        onSuccess?.();
      }
    } catch {
      setError('Network error while submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#94631A] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900">Audit Request Confirmed</h3>
            <p className="text-slate-600 leading-relaxed">
              Thanks! We&apos;ve received your request and will review your website.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setForm({
                  name: '',
                  business: '',
                  website: '',
                  email: '',
                  phone: '',
                  service: 'New Website',
                });
              }}
              className="text-sm font-semibold text-[#94631A] hover:text-[#090A0D] pt-1"
            >
              Submit another website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-4"
      noValidate
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="audit-name" className="block text-sm font-medium text-slate-700 mb-1.5">
            Name *
          </label>
          <input
            id="audit-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your full name"
            className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
          />
        </div>
        <div>
          <label htmlFor="audit-business" className="block text-sm font-medium text-slate-700 mb-1.5">
            Business Name
          </label>
          <input
            id="audit-business"
            type="text"
            value={form.business}
            onChange={(e) => setForm({ ...form, business: e.target.value })}
            placeholder="Your company name"
            className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="audit-website" className="block text-sm font-medium text-slate-700 mb-1.5">
          Website URL
        </label>
        <input
          id="audit-website"
          type="url"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
          placeholder="https://yourbusiness.com"
          className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="audit-email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email *
          </label>
          <input
            id="audit-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@company.com"
            className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
          />
        </div>
        <div>
          <label htmlFor="audit-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
            Phone
          </label>
          <input
            id="audit-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+1 (555) 000-0000"
            className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="audit-service" className="block text-sm font-medium text-slate-700 mb-1.5">
          What do you need help with?
        </label>
        <select
          id="audit-service"
          value={form.service}
          onChange={(e) => setForm({ ...form, service: e.target.value })}
          className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#090A0D]"
        >
          {AUDIT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full h-12 inline-flex items-center justify-center px-6 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] disabled:opacity-60 rounded-lg transition-colors"
      >
        {submitting ? 'Submitting Request...' : 'Request My Free Audit'}
      </button>
    </form>
  );
};

interface ContactSectionBlockProps {
  settings: AgencySettings;
  defaultService?: string;
}

const CONTACT_SERVICES = [
  'Website Design',
  'WordPress Development',
  'Website Redesign',
  'Landing Page',
  'SEO',
  'Local SEO',
  'Google Ads',
  'Google Business Profile',
  'Copywriting',
  'Other',
];

const BUDGET_OPTIONS = [
  'Under $500',
  '$500–$1,000',
  '$1,000–$2,500',
  '$2,500+',
  'Not Sure',
];

export const ContactSectionBlock: React.FC<ContactSectionBlockProps> = ({
  settings,
  defaultService = 'Website Design',
}) => {
  const [form, setForm] = useState({
    name: '',
    business: '',
    email: '',
    phone: '',
    website: '',
    service: defaultService,
    budget: '$500–$1,000',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`;
  const secondaryTelHref = `tel:${settings.secondaryPhone.replace(/[^\d+]/g, '')}`;
  const safeGbpUrl = sanitizeExternalUrl(settings.gbpReviewUrl);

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
          leadSource: 'Contact Form',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Please check your contact information and try again.');
      } else {
        setSubmitted(true);
        trackConversionEvent('contact_submission', {
          service: form.service,
          budget: form.budget,
        });
        trackConversionEvent('quote_request', {
          service: form.service,
          budget: form.budget,
        });
      }
    } catch {
      setError('Unable to send your request right now. Please try again or reach us via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="lg:col-span-5 space-y-8">
        <div className="space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Let&apos;s Talk About Your Business.
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Tell us what you&apos;re working on, what isn&apos;t working and where you want to go. We&apos;ll take it from there.
          </p>
        </div>

        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="flex items-start gap-3.5 pt-2">
            <Mail className="w-5 h-5 text-[#94631A] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs font-medium text-slate-500">Email</div>
              <a
                href={`mailto:${settings.email}`}
                onClick={() => trackConversionEvent('email_click', { location: 'contact_section' })}
                className="text-base font-semibold text-slate-900 hover:text-[#94631A] transition-colors break-all"
              >
                {settings.email}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <MessageSquare className="w-5 h-5 text-[#94631A] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs font-medium text-slate-500">Primary WhatsApp</div>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackConversionEvent('whatsapp_click', { location: 'contact_section' })}
                className="text-base font-semibold text-slate-900 hover:text-[#94631A] transition-colors font-mono tabular-nums"
              >
                {settings.whatsappDisplay}
              </a>
            </div>
          </div>

          {settings.secondaryPhone && (
            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-[#94631A] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs font-medium text-slate-500">Secondary Phone (US)</div>
                <a
                  href={secondaryTelHref}
                  onClick={() =>
                    trackConversionEvent('phone_click', {
                      location: 'contact_section',
                      number: settings.secondaryPhone,
                    })
                  }
                  className="text-base font-semibold text-slate-900 hover:text-[#94631A] transition-colors font-mono tabular-nums"
                >
                  {settings.secondaryPhoneDisplay || settings.secondaryPhone}
                </a>
              </div>
            </div>
          )}

          {safeGbpUrl && (
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#94631A] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs font-medium text-slate-500">Google Business Profile</div>
                <a
                  href={safeGbpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversionEvent('cta_click', {
                      location: 'contact_section',
                      label: 'Google Business Profile Review',
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#94631A] hover:text-[#090A0D] transition-colors"
                >
                  <span>View Profile &amp; Leave a Google Review</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackConversionEvent('whatsapp_click', { location: 'contact_cta_button' })}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-[#94631A]" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>

          {safeGbpUrl && (
            <a
              href={safeGbpUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversionEvent('cta_click', {
                  location: 'contact_gbp_button',
                  label: 'Google Business Profile',
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors"
            >
              <span>Review Us on Google</span>
              <ExternalLink className="w-4 h-4 text-[#94631A]" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        {submitted ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 space-y-3">
            <CheckCircle2 className="w-7 h-7 text-[#94631A]" aria-hidden="true" />
            <h3 className="text-xl font-bold text-slate-900">Project Request Received</h3>
            <p className="text-slate-600 leading-relaxed">
              Thank you for contacting Boomtech22 Agency. We&apos;ve received your project details and will reply shortly with next steps.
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
                  service: defaultService,
                  budget: '$500–$1,000',
                  message: '',
                });
              }}
              className="text-sm font-semibold text-[#94631A] hover:text-[#090A0D] pt-2"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
                />
              </div>
              <div>
                <label htmlFor="contact-business" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Business Name
                </label>
                <input
                  id="contact-business"
                  type="text"
                  value={form.business}
                  onChange={(e) => setForm({ ...form, business: e.target.value })}
                  placeholder="Your business name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@company.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
                />
              </div>
              <div>
                <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-website" className="block text-sm font-medium text-slate-700 mb-1.5">
                Website URL
              </label>
              <input
                id="contact-website"
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://yourwebsite.com"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-service" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Services Interested In
                </label>
                <select
                  id="contact-service"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#090A0D]"
                >
                  {CONTACT_SERVICES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="contact-budget" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Project Budget
                </label>
                <select
                  id="contact-budget"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#090A0D]"
                >
                  {BUDGET_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="contact-details" className="block text-sm font-medium text-slate-700 mb-1.5">
                Project Details
              </label>
              <textarea
                id="contact-details"
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your business, goals, and timeline..."
                className="w-full p-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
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
              className="w-full sm:w-auto h-12 inline-flex items-center justify-center px-7 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Sending Request...' : 'Send Project Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
