import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { BlogCategory, CmsContent } from '../types/agency.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { usePageSEO } from '../utils/seo.ts';

interface BlogPageProps {
  cms: CmsContent;
  slug?: string;
  onNavigate: (path: string) => void;
}

const BLOG_CATEGORIES: ('All' | BlogCategory)[] = [
  'All',
  'Web Design',
  'SEO',
  'Google Ads',
  'Local SEO',
  'Digital Marketing',
  'Business Growth',
];

export const BlogPage: React.FC<BlogPageProps> = ({ cms, slug, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');

  const activeArticle = slug
    ? cms.blogPosts.find((p) => p.slug === slug) || null
    : null;

  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (activeArticle) {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
            {
              '@type': 'ListItem',
              position: 3,
              name: activeArticle.title,
              item: `${origin}/blog/${activeArticle.slug}`,
            },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: activeArticle.title,
          description: activeArticle.excerpt,
          datePublished: activeArticle.publishedDate,
          author: {
            '@type': 'Organization',
            name: cms.settings.agencyName,
          },
          publisher: {
            '@type': 'Organization',
            name: cms.settings.agencyName,
          },
        },
      ];
    }

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
        ],
      },
    ];
  }, [activeArticle, cms.settings.agencyName]);

  usePageSEO({
    title: activeArticle
      ? `${activeArticle.title} | Boomtech22 Agency`
      : 'Blog – Practical Digital Marketing Advice | Boomtech22 Agency',
    description: activeArticle
      ? activeArticle.excerpt
      : 'Practical web design, SEO, Google Ads, and local marketing guides for business owners ready to grow.',
    path: activeArticle ? `/blog/${activeArticle.slug}` : '/blog',
    type: activeArticle ? 'article' : 'website',
    image: activeArticle?.featuredImage,
    schemas,
  });

  if (activeArticle) {
    return (
      <div className="bg-white py-14 sm:py-20">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to All Articles</span>
          </a>

          <div className="space-y-4">
            <div className="text-xs font-medium text-slate-500">
              {activeArticle.category} · {activeArticle.publishedDate} · {activeArticle.readTime}
            </div>
            <h1 className="text-[clamp(1.9rem,3.5vw,2.8rem)] font-bold tracking-tight text-slate-900 leading-tight">
              {activeArticle.title}
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">{activeArticle.excerpt}</p>
          </div>

          <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
            <ResilientImage
              src={activeArticle.featuredImage}
              alt={activeArticle.title}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-5 text-base sm:text-lg text-slate-700 leading-relaxed">
            {activeArticle.content.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="mt-12 p-8 rounded-2xl bg-[#090A0D] text-white space-y-4">
            <h2 className="text-2xl font-bold">Need Help Applying This to Your Business?</h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Book a free 30-minute consultation to review your website, SEO, or Google Ads strategy.
            </p>
            <div>
              <a
                href="/book-consultation"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/book-consultation');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
              >
                <span>Book a Free Consultation</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      </div>
    );
  }

  const filteredPosts =
    selectedCategory === 'All'
      ? cms.blogPosts
      : cms.blogPosts.filter((post) => post.category === selectedCategory);

  return (
    <div className="bg-white">
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#94631A]">
              Resources &amp; Guides
            </p>
            <h1 className="text-[clamp(2rem,3.6vw,3.25rem)] font-bold tracking-tight text-slate-900">
              Practical Digital Marketing Advice for Business Owners.
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Filter blog articles by category"
            className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl"
          >
            {BLOG_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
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
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    <ResilientImage
                      src={post.featuredImage}
                      alt={post.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={post.category}
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="text-xs font-medium text-slate-500">
                      {post.category} · {post.publishedDate} · {post.readTime}
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 leading-snug">{post.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-2">
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/blog/${post.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#94631A] hover:text-[#090A0D] transition-colors"
                  >
                    <span>Read More</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
