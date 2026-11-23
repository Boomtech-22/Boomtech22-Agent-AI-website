import React from 'react';
import { BrandLogo } from './BrandLogo.tsx';
import type { AgencySettings } from '../types/agency.ts';
import { trackConversionEvent } from '../utils/analytics.ts';
import { sanitizeExternalUrl } from '../utils/sanitizeUrl.ts';

interface FooterProps {
  settings: AgencySettings;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`;
  const secondaryTelHref = `tel:${settings.secondaryPhone.replace(/[^\d+]/g, '')}`;
  const safeGbpUrl = sanitizeExternalUrl(settings.gbpReviewUrl);

  return (
    <footer className="bg-[#090A0D] text-slate-300 border-t border-neutral-800 pb-20 sm:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-neutral-800">
          <div className="lg:col-span-2 space-y-4">
            <a
              href="/"
              onClick={(e) => go(e, '/')}
              className="inline-flex focus-visible:rounded-md"
            >
              <BrandLogo inverted />
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {settings.tagline || 'Web Development, SEO & Google Ads for Businesses Ready to Grow.'}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/about" onClick={(e) => go(e, '/about')} className="hover:text-white transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="/work" onClick={(e) => go(e, '/work')} className="hover:text-white transition-colors">
                  Work
                </a>
              </li>
              <li>
                <a href="/blog" onClick={(e) => go(e, '/blog')} className="hover:text-white transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => go(e, '/contact')} className="hover:text-white transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <a href="/faq" onClick={(e) => go(e, '/faq')} className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/services#website-design-development" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  Website Design
                </a>
              </li>
              <li>
                <a href="/services#wordpress-development" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  WordPress Development
                </a>
              </li>
              <li>
                <a href="/services#landing-page-design" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  Landing Pages
                </a>
              </li>
              <li>
                <a href="/services#seo" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  SEO
                </a>
              </li>
              <li>
                <a href="/services#local-seo" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  Local SEO
                </a>
              </li>
              <li>
                <a href="/services#google-ads" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  Google Ads
                </a>
              </li>
              <li>
                <a href="/services#google-business-profile-optimization" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  Google Business Profile
                </a>
              </li>
              <li>
                <a href="/services#copywriting" onClick={(e) => go(e, '/services')} className="hover:text-white transition-colors">
                  Copywriting
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase mb-4">
              Resources
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/blog" onClick={(e) => go(e, '/blog')} className="hover:text-white transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="/blog" onClick={(e) => go(e, '/blog')} className="hover:text-white transition-colors">
                  SEO Guides
                </a>
              </li>
              <li>
                <a href="/blog" onClick={(e) => go(e, '/blog')} className="hover:text-white transition-colors">
                  Website Tips
                </a>
              </li>
              <li>
                <a href="/blog" onClick={(e) => go(e, '/blog')} className="hover:text-white transition-colors">
                  Google Ads Guides
                </a>
              </li>
              <li>
                <a href="/faq" onClick={(e) => go(e, '/faq')} className="hover:text-white transition-colors">
                  FAQs
                </a>
              </li>
              <li>
                <a href="/portal" onClick={(e) => go(e, '/portal')} className="text-[#D4A24E] hover:text-white transition-colors">
                  Client Portal
                </a>
              </li>
              <li>
                <a href="/admin" onClick={(e) => go(e, '/admin')} className="text-slate-400 hover:text-white transition-colors">
                  Agency CMS
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase mb-4">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  onClick={() => trackConversionEvent('email_click', { location: 'footer' })}
                  className="hover:text-white transition-colors break-all"
                >
                  Email
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackConversionEvent('whatsapp_click', { location: 'footer' })}
                  className="hover:text-white transition-colors"
                >
                  WhatsApp
                </a>
              </li>
              {settings.secondaryPhone && (
                <li>
                  <a
                    href={secondaryTelHref}
                    onClick={() => trackConversionEvent('phone_click', { location: 'footer', number: settings.secondaryPhone })}
                    className="hover:text-white transition-colors font-mono text-xs tabular-nums"
                  >
                    US: {settings.secondaryPhoneDisplay || settings.secondaryPhone}
                  </a>
                </li>
              )}
              <li>
                <a
                  href="/book-consultation"
                  onClick={(e) => {
                    trackConversionEvent('cta_click', { location: 'footer', label: 'Book a Consultation' });
                    go(e, '/book-consultation');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Book a Consultation
                </a>
              </li>
              {safeGbpUrl && (
                <li>
                  <a
                    href={safeGbpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackConversionEvent('cta_click', { location: 'footer', label: 'Google Business Profile Review' })}
                    className="text-[#D4A24E] hover:text-white transition-colors"
                  >
                    Google Reviews
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex items-center justify-between text-sm text-slate-400">
          <span>Boomtech22 Agency</span>
        </div>
      </div>
    </footer>
  );
};
