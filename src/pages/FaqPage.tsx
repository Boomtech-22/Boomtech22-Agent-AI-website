import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Search } from 'lucide-react';
import type { CmsContent } from '../types/agency.ts';
import { usePageSEO } from '../utils/seo.ts';

interface FaqPageProps {
  cms: CmsContent;
  onNavigate: (path: string) => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ cms, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(cms.faqs[0]?.id || '');

  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${origin}/faq` },
        ],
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
  }, [cms.faqs]);

  usePageSEO({
    title: 'Frequently Asked Questions | Boomtech22 Agency',
    description:
      'Answers to common questions about website timelines, WordPress development, SEO, Google Ads management, international clients, and pricing.',
    path: '/faq',
    schemas,
  });

  const filteredFaqs = cms.faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(query.toLowerCase()) ||
      faq.answer.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="bg-white">
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="text-[clamp(2rem,3.6vw,3.25rem)] font-bold tracking-tight text-slate-900">
            Frequently Asked Questions
          </h1>
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search frequently asked questions"
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {filteredFaqs.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 text-center text-slate-600">
              No questions matched your search. Try clearing the search box or book a consultation directly.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
              {filteredFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? '' : faq.id)}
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
          )}

          <div className="p-8 rounded-2xl bg-[#090A0D] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold">Still Have Questions About Your Project?</h2>
              <p className="text-sm text-slate-300">
                Book a free consultation and we will map out the right starting point together.
              </p>
            </div>
            <a
              href="/book-consultation"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/book-consultation');
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Book a Free Consultation</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
