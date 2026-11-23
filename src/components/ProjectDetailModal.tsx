import React, { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { ProjectItem } from '../types/agency.ts';
import { ResilientImage } from './ResilientImage.tsx';
import { sanitizeExternalUrl } from '../utils/sanitizeUrl.ts';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onRequestSimilar: (project: ProjectItem) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onRequestSimilar,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const safeUrl = sanitizeExternalUrl(project.url);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {project.industry} · {project.domain}
            </p>
            <h3 id="project-modal-title" className="text-xl font-bold text-slate-900">
              {project.businessName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <ResilientImage
              src={project.screenshotUrl}
              alt={`${project.businessName} website showcase`}
              className="w-full h-full object-cover"
              loading="eager"
              fallbackLabel={project.domain}
            />
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">Project Overview</h4>
            <p className="text-slate-600 leading-relaxed">{project.description}</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-900">Services Provided</h4>
            <p className="text-sm text-slate-600">{project.servicesProvided.join(' · ')}</p>
          </div>

          {project.verifiedMetric && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-medium text-slate-500 mb-1">Verified Outcome</div>
              <div className="text-sm font-semibold text-slate-900">{project.verifiedMetric}</div>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onRequestSimilar(project)}
              className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
            >
              Book a Consultation for a Similar Project
            </button>
            {safeUrl && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <span>Visit {project.domain}</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
