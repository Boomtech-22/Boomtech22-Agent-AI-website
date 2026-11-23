import React, { useMemo } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { CmsContent } from '../types/agency.ts';
import { trackConversionEvent } from '../utils/analytics.ts';
import { usePageSEO } from '../utils/seo.ts';

interface ServicesPageProps {
  cms: CmsContent;
  onNavigate: (path: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ cms, onNavigate }) => {
  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${origin}/services` },
        ],
      },
      ...cms.services.map((srv) => ({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: srv.title,
        description: srv.shortDescription,
        provider: {
          '@type': 'Organization',
          name: cms.settings.agencyName,
        },
      })),
    ];
  }, [cms]);

  usePageSEO({
    title: 'Services – Web Design, WordPress, SEO & Google Ads | Boomtech22',
    description:
      'Explore Boomtech22 Agency services: custom website design, WordPress development, landing pages, SEO, Local SEO, Google Ads, copywriting, and maintenance.',
    path: '/services',
    schemas,
  });

  return (
    <div className="bg-white">
      <section className="bg-[#090A0D] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#D4A24E]">
            Agency Capabilities
          </p>
          <h1 className="text-[clamp(2rem,3.8vw,3.25rem)] font-bold tracking-tight max-w-3xl leading-tight">
            Digital Services Designed Around Business Growth.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Every capability is structured to solve a specific growth bottleneck—from helping buyers find you on Google to turning visits into qualified enquiries.
          </p>
          <div className="pt-2">
            <a
              href="/book-consultation"
              onClick={(e) => {
                e.preventDefault();
                trackConversionEvent('cta_click', { location: 'services_hero', label: 'Discuss Your Project' });
                onNavigate('/book-consultation');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
            >
              <span>Discuss Your Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {cms.services.map((service, idx) => (
            <article
              key={service.id}
              id={service.slug}
              className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-10 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono font-semibold text-[#94631A] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{service.title}</h2>
                  <p className="text-base text-slate-600 max-w-2xl">{service.shortDescription}</p>
                </div>
                <a
                  href="/book-consultation"
                  onClick={(e) => {
                    e.preventDefault();
                    trackConversionEvent('cta_click', { location: 'service_card', service: service.title });
                    onNavigate('/book-consultation');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Discuss Your Project</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    The Problem
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{service.problem}</p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Our Solution
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{service.solution}</p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    What&apos;s Included
                  </h3>
                  <ul className="space-y-1.5">
                    {service.included.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-[#94631A] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Who It&apos;s For
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{service.whoItIsFor}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
