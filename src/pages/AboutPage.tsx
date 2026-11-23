import React, { useMemo } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { CmsContent } from '../types/agency.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { usePageSEO } from '../utils/seo.ts';

interface AboutPageProps {
  cms: CmsContent;
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ cms, onNavigate }) => {
  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'About', item: `${origin}/about` },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: cms.settings.agencyName,
        description: cms.settings.tagline,
        email: cms.settings.email,
      },
    ];
  }, [cms]);

  usePageSEO({
    title: 'About Boomtech22 Agency – Digital Growth & Web Systems',
    description:
      'Learn how Boomtech22 Agency combines web development, SEO, Google Ads, and conversion copywriting to help businesses earn trust and generate leads.',
    path: '/about',
    schemas,
  });

  return (
    <div className="bg-white">
      <section className="py-16 sm:py-20 bg-[#090A0D] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#D4A24E]">
              About Boomtech22 Agency
            </p>
            <h1 className="text-[clamp(2rem,3.6vw,3.25rem)] font-bold tracking-tight text-white leading-tight">
              Helping Businesses Build a Stronger Digital Presence.
            </h1>
            <div className="space-y-4 text-base text-slate-300 leading-relaxed">
              <p>
                Boomtech22 Agency helps businesses build websites and digital marketing systems designed around visibility, trust and growth.
              </p>
              <p>
                We combine web development, SEO, Google Ads and conversion-focused content to help businesses create a stronger path from online search to customer enquiry.
              </p>
            </div>
            <div>
              <a
                href="/book-consultation"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/book-consultation');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
              >
                <span>Work With Us</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-700 bg-slate-900">
              <ResilientImage
                src="/src/assets/images/agency_studio_environment_1795425046179.jpg"
                alt="Boomtech22 Agency team workspace"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl border border-slate-200 bg-white space-y-3">
            <h2 className="text-2xl font-bold text-slate-900">Our Approach</h2>
            <p className="text-slate-600 leading-relaxed">
              Every project begins with your business model and customer journey—not a decorative template. We align page structure, technical speed, search architecture, and ad landing pages so each channel reinforces the others.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-slate-200 bg-white space-y-3">
            <h2 className="text-2xl font-bold text-slate-900">What We Believe</h2>
            <p className="text-slate-600 leading-relaxed">
              Business owners deserve straightforward communication, realistic expectations, and digital assets they truly own. We focus on clarity, usability, and measurable lead pathways over vanity design trends.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-slate-200 bg-white space-y-3">
            <h2 className="text-2xl font-bold text-slate-900">How We Work</h2>
            <p className="text-slate-600 leading-relaxed">
              We partner closely with founders, contractors, and service teams across the US, UK, Canada, Australia, and internationally—delivering structured discovery, transparent milestones, and reliable post-launch support.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-slate-200 bg-white space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">Why Clients Work With Us</h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                'One cohesive partner for web development, SEO, and Google Ads',
                'Clear messaging crafted for real customers',
                'Fast, mobile-ready websites built for conversion',
                'Direct communication with zero agency bloat',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#94631A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#090A0D] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-3xl font-bold">Ready to Build a Stronger Online Presence?</h2>
          <p className="text-slate-300">
            Schedule a free consultation to discuss your website, SEO, or Google Ads goals.
          </p>
          <div>
            <a
              href="/book-consultation"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/book-consultation');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
            >
              <span>Work With Us</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
