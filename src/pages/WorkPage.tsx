import React, { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import type { CmsContent, ProjectCategory, ProjectItem } from '../types/agency.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { ProjectDetailModal } from '../components/ProjectDetailModal.tsx';
import { sanitizeExternalUrl } from '../utils/sanitizeUrl.ts';
import { usePageSEO } from '../utils/seo.ts';

interface WorkPageProps {
  cms: CmsContent;
  onNavigate: (path: string) => void;
}

const CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Web Design',
  'WordPress',
  'Landing Pages',
  'SEO',
  'Google Ads',
];

export const WorkPage: React.FC<WorkPageProps> = ({ cms, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const schemas = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Work', item: `${origin}/work` },
        ],
      },
    ];
  }, []);

  usePageSEO({
    title: 'Portfolio & Client Work | Boomtech22 Agency',
    description:
      'Browse selected website design, WordPress, landing page, SEO, and Google Ads projects delivered by Boomtech22 Agency.',
    path: '/work',
    schemas,
  });

  const projects =
    selectedCategory === 'All'
      ? cms.projects
      : cms.projects.filter((p) => p.categories.includes(selectedCategory));

  return (
    <div className="bg-white">
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#94631A]">
              Selected Work
            </p>
            <h1 className="text-[clamp(2rem,3.6vw,3.25rem)] font-bold tracking-tight text-slate-900">
              Websites Built to Make Businesses Look Professional.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Explore websites and growth systems built for fintech, creative production, capital advisory, hospitality, and commercial service businesses.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects"
            className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl"
          >
            {CATEGORIES.map((category) => {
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
            {projects.map((project) => {
              const safeUrl = sanitizeExternalUrl(project.url);
              return (
                <article
                  key={project.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                      <ResilientImage
                        src={project.screenshotUrl}
                        alt={`${project.businessName} website screenshot`}
                        className="w-full h-full object-cover"
                        fallbackLabel={project.domain}
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="text-xs font-medium text-slate-500">
                        {project.industry} · {project.domain}
                      </div>
                      <h2 className="text-xl font-bold text-slate-900">{project.businessName}</h2>
                      <p className="text-xs font-medium text-slate-500">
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
                  <div className="px-6 pb-6 pt-3 flex items-center justify-between border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#94631A] hover:text-[#090A0D]"
                    >
                      <span>View Project</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.domain}`}
                        className="text-slate-400 hover:text-slate-700 p-1.5"
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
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
