import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Printer,
  X,
} from 'lucide-react';
import {
  BlogArticle,
  ProjectItem,
  ResumeData,
  getSafeUrl,
} from '../data/portfolioData';
import { ProjectMockupRenderer } from './ProjectMockups';

function useModalKeyClose(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);
}

/* -------------------------------------------------------------------------- */
/* Case Study Lightbox Modal                                                  */
/* -------------------------------------------------------------------------- */
export function CaseStudyModal({
  project,
  projects,
  onClose,
  onNavigate,
  onInquire,
}: {
  project: ProjectItem | null;
  projects: ProjectItem[];
  onClose: () => void;
  onNavigate: (project: ProjectItem) => void;
  onInquire: (serviceLabel: string) => void;
}) {
  useModalKeyClose(Boolean(project), onClose);

  if (!project) return null;

  const currentIdx = projects.findIndex((p) => p.id === project.id);
  const prevProject =
    projects.length > 1
      ? projects[currentIdx <= 0 ? projects.length - 1 : currentIdx - 1]
      : null;
  const nextProject =
    projects.length > 1
      ? projects[currentIdx === projects.length - 1 ? 0 : currentIdx + 1]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-[#171717] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-[#E6E0D8]"
      >
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-[#EFEAE3] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#6E6A64] min-w-0">
            <span className="font-semibold text-[#D97200] whitespace-nowrap">
              {project.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.client}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="w-9 h-9 rounded-full bg-[#F3EFEA] hover:bg-[#171717] hover:text-white text-[#171717] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          <div>
            <h2
              id="case-study-title"
              className="font-display font-extrabold text-2xl sm:text-4xl text-[#171717] tracking-tight mb-3"
            >
              {project.title}
            </h2>
            <p className="text-[#5C5955] text-[15px] leading-relaxed max-w-2xl">
              {project.summary}
            </p>
          </div>

          <div className="rounded-xl overflow-hidden">
            <ProjectMockupRenderer
              type={project.mockupType}
              customImageUrl={project.customImageUrl}
              title={project.title}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-[#EFEAE3]">
            <div>
              <div className="text-[11px] text-[#7A756E] mb-1">Client</div>
              <div className="text-sm font-semibold text-[#171717]">{project.client}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#7A756E] mb-1">Role</div>
              <div className="text-sm font-semibold text-[#171717]">{project.role}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#7A756E] mb-1">Timeline</div>
              <div className="text-sm font-semibold text-[#171717]">{project.timeline}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#7A756E] mb-1">Primary Impact</div>
              <div className="text-sm font-bold text-[#D97200] tabular-nums">
                {project.metrics[0]?.value} {project.metrics[0]?.label}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-display font-bold text-lg text-[#171717] mb-2">
                The Challenge
              </h3>
              <p className="text-sm text-[#5C5955] leading-relaxed">{project.challenge}</p>
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-[#171717] mb-2">
                Design Approach
              </h3>
              <p className="text-sm text-[#5C5955] leading-relaxed">{project.solution}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#F8F5F1] rounded-xl p-6">
            <div>
              <h4 className="font-display font-bold text-sm text-[#171717] mb-3">
                Measured Results
              </h4>
              <div className="space-y-2.5">
                {project.metrics.map((m, idx) => (
                  <div
                    key={`${m.label}-${idx}`}
                    className="flex items-center justify-between text-sm border-b border-[#EAE4DC] pb-2 last:border-none last:pb-0"
                  >
                    <span className="text-[#5C5955]">{m.label}</span>
                    <span className="font-mono font-bold text-[#171717] tabular-nums">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display font-bold text-sm text-[#171717] mb-3">
                Key Deliverables
              </h4>
              <ul className="space-y-2">
                {project.deliverables.map((d, idx) => (
                  <li
                    key={`${d}-${idx}`}
                    className="flex items-center gap-2 text-sm text-[#3D3A37]"
                  >
                    <Check className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#EFEAE3]">
            <div className="flex items-center gap-2">
              {prevProject && (
                <button
                  type="button"
                  onClick={() => onNavigate(prevProject)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-semibold text-[#171717] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
              )}
              {nextProject && (
                <button
                  type="button"
                  onClick={() => onNavigate(nextProject)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-semibold text-[#171717] transition-colors cursor-pointer"
                >
                  <span>Next Project</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onInquire('UI/UX Product Design');
              }}
              className="inline-flex items-center gap-2 bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold uppercase tracking-[0.06em] px-5 py-2.5 rounded-[4px] transition-colors cursor-pointer"
            >
              <span>Discuss a Similar Project</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive CV / Resume Preview & Download Modal                           */
/* -------------------------------------------------------------------------- */
export function CvModal({
  resume,
  isOpen,
  onClose,
}: {
  resume: ResumeData;
  isOpen: boolean;
  onClose: () => void;
}) {
  useModalKeyClose(isOpen, onClose);

  if (!isOpen) return null;

  const handleDownloadTxt = () => {
    const lines = [
      `${resume.fullName} — ${resume.role}`,
      `${resume.location} | ${resume.email} | ${resume.website}`,
      '',
      'PROFILE',
      resume.summary,
      '',
      'EXPERIENCE',
      ...resume.experience.flatMap((exp) => [
        `${exp.role} — ${exp.company} (${exp.period})`,
        ...exp.highlights.map((h) => `  • ${h}`),
        '',
      ]),
      'CORE SKILLS',
      resume.skills.join(' · '),
      '',
      'RECOGNITION',
      ...resume.awards.map((a) => `  • ${a}`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeFileName =
      resume.fullName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Resume';
    a.download = `${safeFileName}_CV.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-[#171717] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-[#E6E0D8]"
      >
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-[#EFEAE3] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="cv-modal-title" className="font-display font-bold text-base text-[#171717]">
              Curriculum Vitae — {resume.fullName}
            </h2>
            <p className="text-xs text-[#6E6A64]">{resume.role}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 bg-[var(--color-accent)] hover:opacity-90 text-white text-xs font-semibold px-3.5 py-2 rounded-[4px] transition-opacity cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 border border-[#DCD5CC] hover:border-[#171717] text-[#171717] text-xs font-semibold px-3 py-2 rounded-[4px] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV modal"
              className="w-9 h-9 rounded-full bg-[#F3EFEA] hover:bg-[#171717] hover:text-white text-[#171717] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-7">
          <div className="pb-6 border-b border-[#EFEAE3]">
            <h3 className="font-display font-extrabold text-3xl text-[#171717] tracking-tight">
              {resume.fullName}
            </h3>
            <p className="text-sm font-semibold text-[#D97200] mt-1">{resume.role}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6A64] mt-2">
              <span>{resume.location}</span>
              <span aria-hidden="true">·</span>
              <span>{resume.email}</span>
              <span aria-hidden="true">·</span>
              <span>{resume.website}</span>
            </div>
            <p className="text-sm text-[#4F4C48] leading-relaxed mt-4">{resume.summary}</p>
          </div>

          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-[0.1em] text-[#7A756E] mb-4">
              Work Experience
            </h4>
            <div className="space-y-6">
              {resume.experience.map((exp, idx) => (
                <div key={`${exp.company}-${idx}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                    <div className="font-display font-bold text-base text-[#171717]">
                      {exp.role}{' '}
                      <span className="font-normal text-[#6E6A64]">— {exp.company}</span>
                    </div>
                    <span className="font-mono text-xs text-[#7A756E] tabular-nums">
                      {exp.period}
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {exp.highlights.map((item, hIdx) => (
                      <li
                        key={`${item}-${hIdx}`}
                        className="text-sm text-[#524F4B] leading-relaxed pl-4 relative before:content-[''] before:w-1.5 before:h-1.5 before:rounded-full before:bg-[var(--color-accent)] before:absolute before:left-0 before:top-2"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#EFEAE3]">
            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-[0.1em] text-[#7A756E] mb-3">
                Core Capabilities
              </h4>
              <p className="text-sm text-[#3D3A37] leading-7">
                {resume.skills.join(' · ')}
              </p>
            </div>
            <div>
              <h4 className="font-display font-bold text-xs uppercase tracking-[0.1em] text-[#7A756E] mb-3">
                Recognition
              </h4>
              <ul className="space-y-2 text-sm text-[#3D3A37]">
                {resume.awards.map((award, aIdx) => (
                  <li key={`${award}-${aIdx}`} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" />
                    <span>{award}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Blog Article Reader Modal                                                  */
/* -------------------------------------------------------------------------- */
export function ArticleModal({
  article,
  authorName,
  onClose,
}: {
  article: BlogArticle | null;
  authorName: string;
  onClose: () => void;
}) {
  useModalKeyClose(Boolean(article), onClose);

  if (!article) return null;

  const safeImg = getSafeUrl(article.image);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-[#171717] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-[#E6E0D8]"
      >
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-[#EFEAE3] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#6E6A64]">
            <span className="font-semibold text-[#D97200]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.date}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="w-9 h-9 rounded-full bg-[#F3EFEA] hover:bg-[#171717] hover:text-white text-[#171717] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <h2
            id="article-modal-title"
            className="font-display font-extrabold text-2xl sm:text-3xl text-[#171717] leading-tight tracking-tight mb-5"
          >
            {article.title}
          </h2>

          {safeImg && (
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#EAE4DC] mb-6">
              <img
                src={safeImg}
                alt={article.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="space-y-4 text-[15px] text-[#3D3A37] leading-[1.8]">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-[#EFEAE3] flex items-center justify-between">
            <div className="text-xs text-[#6E6A64]">
              Written by <span className="font-semibold text-[#171717]">{authorName}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold uppercase tracking-[0.06em] text-[#171717] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
            >
              Back to Portfolio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
