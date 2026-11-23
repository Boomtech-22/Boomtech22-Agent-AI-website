import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { CmsContent, ProjectCategory, ProjectItem } from '../types/agency.ts';
import { HeroGrowthVisual } from '../components/HeroGrowthVisual.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { AuditForm, ContactSectionBlock } from '../components/LeadForms.tsx';
import { ProjectDetailModal } from '../components/ProjectDetailModal.tsx';
import { trackConversionEvent } from '../utils/analytics.ts';
import { sanitizeExternalUrl } from '../utils/sanitizeUrl.ts';
import { usePageSEO } from '../utils/seo.ts';

interface HomePageProps {
  cms: CmsContent;
  onNavigate: (path: string) => void;
}

const TRUST_INDICATORS = [
  'Conversion-Focused Websites',
  'SEO-Ready Development',
  'Google Ads',
  'Local SEO',
  'Mobile Responsive',
  'Ongoing Support',
];

const PROBLEM_CARDS = [
  {
    title: "Your Website Isn't Converting",
    text: "Visitors land on your website but don't call, message or request a quote.",
  },
  {
    title: "You're Hard to Find on Google",
    text: "Potential customers are searching for your services, but your business isn't appearing where they are looking.",
  },
  {
    title: "Your Ads Aren't Producing Enough",
    text: 'Without the right landing pages, targeting and conversion strategy, advertising can become expensive without generating enough qualified leads.',
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Discovery',
    text: 'Understand your business, customers, competitors and goals.',
  },
  {
    num: '02',
    title: 'Strategy',
    text: 'Develop the website, SEO and advertising strategy.',
  },
  {
    num: '03',
    title: 'Design',
    text: 'Create a modern experience built around your customers.',
  },
  {
    num: '04',
    title: 'Development',
    text: 'Build a fast, responsive and SEO-friendly website.',
  },
  {
    num: '05',
    title: 'Launch',
    text: 'Test everything and launch your new digital presence.',
  },
  {
    num: '06',
    title: 'Growth',
    text: 'Use SEO, Google Ads and ongoing optimization to generate more opportunities.',
  },
];

const PORTFOLIO_CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Web Design',
  'WordPress',
  'Landing Pages',
  'SEO',
  'Google Ads',
];

const FUNNEL_STEPS = [
  { label: 'Search', note: 'High-intent customers search Google for your service' },
  { label: 'Website', note: 'Fast, clear pages tailored to their exact need' },
  { label: 'Trust', note: 'Credible design, structure, and clear messaging' },
  { label: 'Conversion', note: 'Obvious quote, call, or consultation action' },
  { label: 'Lead', note: 'Qualified business enquiry delivered to your team' },
];

export const HomePage: React.FC<HomePageProps> = ({ cms, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>(cms.faqs[0]?.id || '');

  const safeGbpUrl = sanitizeExternalUrl(cms.settings.gbpReviewUrl);

  const homeSchemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const sameAs = safeGbpUrl ? [safeGbpUrl] : undefined;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: cms.settings.agencyName,
        url: origin || undefined,
        email: cms.settings.email,
        telephone: cms.settings.secondaryPhoneDisplay || cms.settings.whatsappDisplay,
        description: cms.settings.tagline,
        sameAs,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: cms.settings.agencyName,
        url: origin || undefined,
        email: cms.settings.email,
        telephone: cms.settings.secondaryPhoneDisplay || cms.settings.whatsappDisplay,
        areaServed: ['United States', 'United Kingdom', 'Canada', 'Australia', 'Worldwide'],
        serviceType: ['Web Development', 'SEO', 'Google Ads', 'Local SEO'],
        sameAs,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: cms.settings.agencyName,
        url: origin || undefined,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: cms.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ];
  }, [cms, safeGbpUrl]);

  usePageSEO({
    title: 'Boomtech22 Agency – Web Development, SEO & Google Ads',
    description:
      'Boomtech22 Agency builds high-converting websites, SEO systems, and Google Ads campaigns that help businesses get found and generate qualified leads.',
    path: '/',
    schemas: homeSchemas,
  });

  const homeServices = cms.services.filter((s) => s.featuredOnHome).slice(0, 8);
  const primaryService = homeServices[0];
  const secondaryServices = homeServices.slice(1);

  const filteredProjects =
    selectedCategory === 'All'
      ? cms.projects
      : cms.projects.filter((proj) => proj.categories.includes(selectedCategory));

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="bg-[#090A0D] text-white pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#D4A24E]">
                Web Development · SEO · Google Ads
              </p>

              <h1 className="text-[clamp(2.25rem,4vw,3.6rem)] font-bold tracking-tight text-white leading-[1.1]">
                Your Website Should Do More Than Look Good.{' '}
                <span className="text-[#D4A24E]">It Should Bring You Customers.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                We build high-converting websites and growth systems that help businesses get found on Google, earn trust, and turn visitors into real leads.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href="/book-consultation"
                  onClick={(e) => {
                    e.preventDefault();
                    trackConversionEvent('cta_click', { location: 'hero', label: 'Book a Free Consultation' });
                    onNavigate('/book-consultation');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Book a Free Consultation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="/work"
                  onClick={(e) => {
                    e.preventDefault();
                    trackConversionEvent('cta_click', { location: 'hero', label: 'See Our Work' });
                    onNavigate('/work');
                  }}
                  className="inline-flex items-center justify-center px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-transparent hover:bg-neutral-800 border border-neutral-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  See Our Work
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <p className="text-sm text-slate-300">
                  No pressure. Just a conversation about your business and how we can help.
                </p>
                <a
                  href="/portal"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/portal');
                  }}
                  className="text-xs font-medium text-slate-400 hover:text-[#D4A24E] underline underline-offset-4 whitespace-nowrap"
                >
                  Existing client? Access Client Portal
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroGrowthVisual />
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="bg-slate-50 py-10 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900">
            Built for businesses that want more than an online presence.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3.5">
            {TRUST_INDICATORS.map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <Check className="w-4 h-4 text-[#94631A] shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PROBLEM SECTION */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Getting Traffic Is Only Half the Battle.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Your business can have a great service and still lose customers if your website is slow, difficult to use, hard to find on Google, or doesn&apos;t give visitors a clear reason to contact you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROBLEM_CARDS.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <span className="text-xs font-mono font-semibold text-[#94631A] tabular-nums">
                    0{index + 1}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">{card.title}</h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{card.text}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                trackConversionEvent('cta_click', { location: 'problem_section', label: "Let's Fix That" });
                scrollToElement('free-audit');
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
            >
              <span>Let&apos;s Fix That</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. SERVICES SECTION */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#94631A]">
              What We Do
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Everything You Need to Turn Online Visibility Into Business.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              We combine web development, SEO and paid advertising to create a stronger path from search to lead.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {primaryService && (
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-7 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="text-xs font-mono font-semibold text-[#94631A] tabular-nums">
                    01 · Core Capability
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">{primaryService.title}</h3>
                  <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                    {primaryService.shortDescription}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    {primaryService.included.map((item) => (
                      <div key={item} className="flex items-center gap-2 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-[#94631A] shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <a
                    href="/services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/services');
                    }}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#94631A] hover:text-[#090A0D] transition-colors"
                  >
                    <span>{primaryService.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}

            {secondaryServices.map((service, idx) => (
              <div
                key={service.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="text-xs font-mono font-medium text-slate-500 tabular-nums">
                    0{idx + 2}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{service.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{service.shortDescription}</p>
                  {(service.slug === 'seo' || service.slug === 'google-ads') && (
                    <ul className="space-y-1.5 pt-2 border-t border-slate-100">
                      {service.included.map((inc) => (
                        <li key={inc} className="flex items-center gap-2 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-[#94631A] shrink-0" aria-hidden="true" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <a
                    href={`/services#${service.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/services');
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-[#94631A] transition-colors"
                  >
                    <span>Learn more</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div>
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/services');
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors"
            >
              <span>View All Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              From Idea to Customers in Three Simple Steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3 pt-6 border-t border-slate-200">
              <div className="text-sm font-mono font-semibold text-[#94631A] tabular-nums">01</div>
              <h3 className="text-xl font-bold text-slate-900">Book a Free Consultation</h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Tell us about your business, your current website and what you want to achieve.
              </p>
            </div>
            <div className="space-y-3 pt-6 border-t border-slate-200">
              <div className="text-sm font-mono font-semibold text-[#94631A] tabular-nums">02</div>
              <h3 className="text-xl font-bold text-slate-900">Get a Growth Plan</h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We identify the biggest opportunities across your website, search visibility and advertising.
              </p>
            </div>
            <div className="space-y-3 pt-6 border-t border-slate-200">
              <div className="text-sm font-mono font-semibold text-[#94631A] tabular-nums">03</div>
              <h3 className="text-xl font-bold text-slate-900">Launch &amp; Grow</h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We build, optimize and improve your online presence with your business goals in mind.
              </p>
            </div>
          </div>

          <div>
            <a
              href="/book-consultation"
              onClick={(e) => {
                e.preventDefault();
                trackConversionEvent('cta_click', { location: 'how_it_works', label: 'Book Your Free Consultation' });
                onNavigate('/book-consultation');
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
            >
              <span>Book Your Free Consultation</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 6. WHY BOOMTECH22 */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Not Just Another Web Design Agency.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
                <ResilientImage
                  src="/src/assets/images/agency_studio_environment_1795425046179.jpg"
                  alt="Boomtech22 Agency strategists and web developers collaborating at studio workspace"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900">
                We Think Beyond the Website.
              </h3>
              <div className="space-y-4 text-base text-slate-600 leading-relaxed">
                <p>A beautiful website is only useful if it helps your business achieve something.</p>
                <p>That&apos;s why we combine design with SEO, conversion strategy and paid advertising.</p>
                <p>
                  The goal isn&apos;t simply to launch your website. The goal is to create an online presence that helps your business get discovered, build trust and generate opportunities.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  'Business-focused strategy',
                  'Conversion-focused design',
                  'SEO-ready websites',
                  'Google Ads expertise',
                  'Mobile-first experience',
                  'Clear communication',
                  'Ongoing optimization',
                ].map((benefit) => (
                  <div key={benefit} className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
                    <Check className="w-4 h-4 text-[#94631A] shrink-0" aria-hidden="true" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PROCESS SECTION */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              How We Build Your Digital Growth System
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.num}
                className="p-6 rounded-2xl border border-slate-200 bg-white space-y-2.5"
              >
                <div className="text-xs font-mono font-semibold text-[#94631A] tabular-nums">
                  {step.num} — {step.title}
                </div>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FEATURED WORK */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#94631A]">
                Selected Work
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Websites Built to Make Businesses Look Professional.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl"
            >
              {PORTFOLIO_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#090A0D] text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    <ResilientImage
                      src={project.screenshotUrl}
                      alt={`${project.businessName} (${project.domain}) website design`}
                      className="w-full h-full object-cover"
                      fallbackLabel={project.domain}
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="text-xs font-medium text-slate-500">
                      {project.industry} · {project.domain}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{project.businessName}</h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {project.servicesProvided.join(' · ')}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">{project.description}</p>
                    {project.verifiedMetric && (
                      <p className="text-xs font-semibold text-[#94631A] pt-1">
                        {project.verifiedMetric}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#94631A] hover:text-[#090A0D] py-1.5 transition-colors"
                  >
                    <span>View Project</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.domain} in new tab`}
                    className="text-slate-400 hover:text-slate-700 p-1.5"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div>
            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/work');
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 9. RESULTS / VALUE FUNNEL SECTION */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Your Business Deserves a Digital Strategy That Works Together.
              </h2>
              <div className="space-y-4 text-base text-slate-600 leading-relaxed">
                <p>SEO and Google Ads can bring people to your business.</p>
                <p>Your website needs to convince them to stay.</p>
                <p>Your landing pages need to make the next step obvious.</p>
                <p className="font-medium text-slate-900">
                  Your entire digital presence should work together.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-3">
                {FUNNEL_STEPS.map((step, i) => (
                  <React.Fragment key={step.label}>
                    <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-semibold text-[#94631A] tabular-nums">
                          0{i + 1}
                        </span>
                        <span className="text-sm font-bold uppercase tracking-wide text-slate-900">
                          {step.label}
                        </span>
                      </div>
                      <span className="text-xs text-slate-600 text-right">{step.note}</span>
                    </div>
                    {i < FUNNEL_STEPS.length - 1 && (
                      <div className="flex justify-center text-[#94631A]" aria-hidden="true">
                        <ArrowDown className="w-4 h-4" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. PRICING SECTION */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#94631A]">
              Simple Pricing
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Choose the Right Starting Point for Your Business.
            </h2>
            {cms.settings.showExactStartingPrice && cms.settings.startingPriceNote && (
              <p className="text-base font-medium text-slate-700">
                {cms.settings.startingPriceNote}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {cms.pricingPlans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl p-7 sm:p-8 flex flex-col justify-between space-y-6 bg-white ${
                  plan.popular
                    ? 'border-2 border-[#090A0D] shadow-sm'
                    : 'border border-slate-200'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                    {plan.popular && (
                      <span className="text-xs font-semibold text-[#94631A]">Popular</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{plan.subtitle}</p>
                  {plan.customPriceLabel && (
                    <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums pt-1">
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
                    trackConversionEvent('cta_click', { location: 'pricing', plan: plan.name });
                    onNavigate('/book-consultation');
                  }}
                  className={`w-full inline-flex items-center justify-center h-11 px-5 text-sm font-semibold rounded-lg transition-colors ${
                    plan.popular
                      ? 'bg-[#D4A24E] hover:bg-[#C8943E] text-[#090A0D]'
                      : 'bg-[#090A0D] hover:bg-neutral-800 text-white'
                  }`}
                >
                  {plan.ctaLabel}
                </a>
              </div>
            ))}
          </div>

          <div className="text-sm text-slate-600 flex flex-wrap items-center gap-2">
            <span>Need something custom?</span>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="font-semibold text-[#94631A] hover:text-[#090A0D] underline underline-offset-4"
            >
              Let&apos;s talk.
            </a>
          </div>
        </div>
      </section>

      {/* 11. FREE WEBSITE AUDIT CTA */}
      <section id="free-audit" className="bg-[#090A0D] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#D4A24E]">
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Free Visibility &amp; Conversion Review</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Not Sure What&apos;s Holding Your Website Back?
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                Get a free website and online visibility review. We&apos;ll look at your website, search visibility, user experience and conversion opportunities.
              </p>
              <div className="space-y-2.5 pt-2 text-sm text-slate-300">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#D4A24E] shrink-0" aria-hidden="true" />
                  <span>Actionable findings specific to your website</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <TrendingUp className="w-4 h-4 text-[#D4A24E] shrink-0" aria-hidden="true" />
                  <span>SEO, speed &amp; Google visibility assessment</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <AuditForm />
            </div>
          </div>
        </div>
      </section>

      {/* 12. TESTIMONIAL SECTION */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                What Our Clients Say
              </h2>
              <p className="text-base text-slate-600">
                Client feedback and project attributions managed through the Boomtech22 Agency CMS.
              </p>
            </div>
            {safeGbpUrl && (
              <a
                href={safeGbpUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent('cta_click', {
                    location: 'testimonials_section',
                    label: 'Google Business Profile Review',
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Google Business Profile Reviews</span>
                <ExternalLink className="w-4 h-4 text-[#94631A]" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cms.testimonials.map((item) => (
              <div
                key={item.id}
                className="p-6 sm:p-7 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-6"
              >
                <div>
                  {item.quote && !item.isPlaceholder ? (
                    <blockquote className="text-base text-slate-700 leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  ) : (
                    <p className="text-sm text-slate-500 leading-relaxed italic">
                      Verified client quote pending publication in the agency CMS. Project delivered for {item.company}.
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <div className="text-sm font-bold text-slate-900">{item.clientName}</div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {item.company} · {item.projectType}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. FAQ SECTION */}
      <section className="bg-slate-50 py-20 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
            {cms.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-base font-semibold text-slate-900">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm sm:text-base text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 14. FINAL CTA */}
      <section className="bg-[#090A0D] text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Ready to Turn Your Website Into a Growth Tool?
          </h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Let&apos;s build a stronger online presence that helps your business get found, trusted and contacted.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href="/book-consultation"
              onClick={(e) => {
                e.preventDefault();
                trackConversionEvent('cta_click', { location: 'final_cta', label: 'Book a Free Consultation' });
                onNavigate('/book-consultation');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
            >
              Book a Free Consultation
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                trackConversionEvent('cta_click', { location: 'final_cta', label: 'Get a Free Quote' });
                scrollToElement('contact-section');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-white bg-transparent border border-neutral-600 hover:border-neutral-400 rounded-lg transition-colors"
            >
              Get a Free Quote
            </a>
          </div>
        </div>
      </section>

      {/* 15. CONTACT SECTION */}
      <section id="contact-section" className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ContactSectionBlock settings={cms.settings} />
        </div>
      </section>

      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onRequestSimilar={() => {
          setActiveProject(null);
          onNavigate('/book-consultation');
        }}
      />
    </div>
  );
};
