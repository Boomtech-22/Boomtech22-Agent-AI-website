import React, { useMemo } from 'react';
import type { CmsContent } from '../types/agency.ts';
import { ContactSectionBlock } from '../components/LeadForms.tsx';
import { usePageSEO } from '../utils/seo.ts';

interface ContactPageProps {
  cms: CmsContent;
}

export const ContactPage: React.FC<ContactPageProps> = ({ cms }) => {
  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Contact', item: `${origin}/contact` },
        ],
      },
    ];
  }, []);

  usePageSEO({
    title: 'Contact & Request a Quote | Boomtech22 Agency',
    description:
      'Request a website, WordPress, SEO, or Google Ads project quote from Boomtech22 Agency or connect directly via email or WhatsApp.',
    path: '/contact',
    schemas,
  });

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ContactSectionBlock settings={cms.settings} />
      </div>
    </div>
  );
};
