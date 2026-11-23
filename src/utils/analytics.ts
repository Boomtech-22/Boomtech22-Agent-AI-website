import type { AgencySettings } from '../types/agency.ts';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type ConversionEventName =
  | 'consultation_booking'
  | 'quote_request'
  | 'audit_request'
  | 'contact_submission'
  | 'whatsapp_click'
  | 'email_click'
  | 'phone_click'
  | 'cta_click';

let initializedKey = '';

export function initAnalyticsTags(settings: AgencySettings): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const key = `${settings.ga4MeasurementId}|${settings.googleAdsConversionId}|${settings.metaPixelId}|${settings.gscVerificationToken}`;
  if (key === initializedKey) return;
  initializedKey = key;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push({ event: 'gtag_call', args });
    };
  }

  if (settings.gscVerificationToken) {
    let meta = document.querySelector('meta[name="google-site-verification"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'google-site-verification');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', settings.gscVerificationToken);
  }

  const gaOrAdsId = settings.ga4MeasurementId || settings.googleAdsConversionId;
  if (gaOrAdsId && /^[A-Za-z0-9_-]{4,40}$/.test(gaOrAdsId)) {
    const existing = document.getElementById('boomtech-gtag-script');
    if (!existing) {
      const script = document.createElement('script');
      script.id = 'boomtech-gtag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaOrAdsId)}`;
      document.head.appendChild(script);
    }
    window.gtag('js', new Date());
    if (settings.ga4MeasurementId) {
      window.gtag('config', settings.ga4MeasurementId);
    }
    if (settings.googleAdsConversionId) {
      window.gtag('config', settings.googleAdsConversionId);
    }
  }

  if (settings.metaPixelId && /^\d{6,25}$/.test(settings.metaPixelId)) {
    if (!window.fbq) {
      const fbqStub = (...args: unknown[]) => {
        window.dataLayer?.push({ event: 'fbq_call', args });
      };
      window.fbq = fbqStub;
    }
    window.fbq('init', settings.metaPixelId);
    window.fbq('track', 'PageView');
  }
}

export function trackConversionEvent(
  eventName: ConversionEventName,
  params: Record<string, string> = {},
): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
    timestamp: new Date().toISOString(),
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  if (typeof window.fbq === 'function') {
    const fbEvent =
      eventName === 'consultation_booking' || eventName === 'quote_request' || eventName === 'audit_request'
        ? 'Lead'
        : eventName === 'contact_submission'
          ? 'Contact'
          : 'CustomEvent';
    window.fbq('track', fbEvent, { action: eventName, ...params });
  }
}
