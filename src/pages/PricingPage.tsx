import React, { useMemo } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { CmsContent } from '../types/agency.ts';
import { trackConversionEvent } from '../utils/analytics.ts';
import { usePageSEO } from '../utils/seo.ts';

interface PricingPageProps {
  cms: CmsContent;
  onNavigate: (path: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ cms, onNavigate }) => {
  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Pricing', item: `${origin}/pricing` },
        ],
      },
    ];
  }, []);

  usePageSEO({
    title: 'Pricing & Packages | Boomtech22 Agency',
    description:
      'Transparent starting points for Starter Websites, Growth Websites, and Growth + Marketing packages with SEO and Google Ads.',
    path: '/pricing',
    schemas,
  });

  return (
    <div className="bg-white">
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#94631A]">
            Simple Pricing
          </p>
          <h1 className="text-[clamp(2rem,3.6vw,3.25rem)] font-bold tracking-tight text-slate-900 max-w-2xl">
            Choose the Right Starting Point for Your Business.
          </h1>
          {cms.settings.showExactStartingPrice && cms.settings.startingPriceNote && (
            <p className="text-base font-medium text-slate-700">
              {cms.settings.startingPriceNote}
            </p>
          )}
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {cms.pricingPlans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl p-8 flex flex-col justify-between space-y-6 bg-white ${
                  plan.popular ? 'border-2 border-[#090A0D] shadow-sm' : 'border border-slate-200'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                    {plan.popular && (
                      <span className="text-xs font-semibold text-[#94631A]">Popular</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{plan.subtitle}</p>
                  {plan.customPriceLabel && (
                    <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                      {plan.customPriceLabel}
                    </div>
                  )}
                  <ul className="space-y-2.5 pt-4 border-t border-slate-100">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-[#94631A] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="/book-consultation"
                  onClick={(e) => {
                    e.preventDefault();
                    trackConversionEvent('cta_click', { location: 'pricing_page', plan: plan.name });
                    onNavigate('/book-consultation');
                  }}
                  className={`w-full inline-flex items-center justify-center h-11 px-5 text-sm font-semibold rounded-lg transition-colors ${
                    plan.popular
                      ? 'bg-[#D4A24E] hover:bg-[#C8943E] text-[#090A0D]'
                      : 'bg-[#090A0D] hover:bg-slate-800 text-white'
                  }`}
                >
                  {plan.ctaLabel}
                </a>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">Need something custom? Let&apos;s talk.</h2>
              <p className="text-sm text-slate-600">
                Request a tailored quote based on your exact pages, integrations, SEO targets, and Google Ads budget.
              </p>
            </div>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Get a Free Quote</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
