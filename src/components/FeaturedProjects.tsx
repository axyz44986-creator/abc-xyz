import { ArrowUpRight } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ProjectMockupRenderer } from './ProjectMockups';

interface FeaturedProjectsProps {
  heading: string;
  projects: ProjectItem[];
  activeCategory: 'All' | 'UI Design' | 'UX & Mobile' | 'Design Systems';
  onCategoryChange: (cat: 'All' | 'UI Design' | 'UX & Mobile' | 'Design Systems') => void;
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: Array<'All' | 'UI Design' | 'UX & Mobile' | 'Design Systems'> = [
  'All',
  'UI Design',
  'UX & Mobile',
  'Design Systems',
];

export default function FeaturedProjects({
  heading,
  projects,
  activeCategory,
  onCategoryChange,
  onSelectProject,
}: FeaturedProjectsProps) {
  const ordered = [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const filtered =
    activeCategory === 'All'
      ? ordered
      : ordered.filter((p) => p.category === activeCategory);

  const leadProject = filtered[0];
  const secondaryProjects = filtered.slice(1);

  return (
    <section id="projects" className="bg-[#F3EFEA] py-20 sm:py-24 lg:py-28">
      <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
        {/* Centered Section Header */}
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="font-display font-extrabold text-[#171717] text-3xl sm:text-[42px] tracking-tight mb-5">
            {heading}
          </h2>

          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="inline-flex flex-wrap items-center justify-center gap-1 p-1 bg-[#E8E2DA] rounded-lg"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#171717] text-white shadow-xs'
                      : 'text-[#4F4C48] hover:text-[#171717]'
                  }`}
                >
                  {category === 'All' ? 'All Projects' : category}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#EAE4DC] p-12 text-center text-sm text-[#6E6A64]">
            No projects in this category yet.
          </div>
        )}

        {/* Lead Full-Width Featured Project Card */}
        {leadProject && (
          <article className="bg-white rounded-2xl p-5 sm:p-8 lg:p-10 shadow-[0_10px_34px_rgba(0,0,0,0.035)] border border-[#EAE4DC] mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7">
                <ProjectMockupRenderer
                  type={leadProject.mockupType}
                  customImageUrl={leadProject.customImageUrl}
                  title={leadProject.title}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col items-start">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D97200] mb-3">
                  <span>{leadProject.category}</span>
                  <span aria-hidden="true" className="text-[#C8C1B8]">
                    ·
                  </span>
                  <span className="text-[#6E6A64] font-medium">
                    {leadProject.client}
                  </span>
                  <span aria-hidden="true" className="text-[#C8C1B8]">
                    ·
                  </span>
                  <span className="text-[#6E6A64] font-medium tabular-nums">
                    {leadProject.year}
                  </span>
                </div>

                <h3 className="font-display font-bold text-[#171717] text-2xl sm:text-[30px] leading-[1.2] tracking-tight mb-4 [text-wrap:balance]">
                  {leadProject.title}
                </h3>

                <p className="text-[#5C5955] text-[15px] leading-[1.7] mb-6">
                  {leadProject.summary}
                </p>

                {leadProject.metrics.length > 0 && (
                  <div className="w-full grid grid-cols-3 gap-3 py-4 mb-6 border-y border-[#EFEAE3]">
                    {leadProject.metrics.slice(0, 3).map((m, idx) => (
                      <div key={`${m.label}-${idx}`}>
                        <div className="font-display font-bold text-lg text-[#171717] tabular-nums">
                          {m.value}
                        </div>
                        <div className="text-[11px] text-[#6E6A64] leading-snug">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onSelectProject(leadProject)}
                  className="inline-flex items-center gap-2 bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold tracking-[0.06em] uppercase px-5 py-3 rounded-[4px] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2"
                >
                  <span>View Case Study</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Secondary Featured Projects Grid */}
        {secondaryProjects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {secondaryProjects.map((project) => (
              <article
                key={project.id}
                className="group bg-white rounded-2xl p-5 sm:p-6 border border-[#EAE4DC] hover:border-[#D4CCC1] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="mb-5">
                    <ProjectMockupRenderer
                      type={project.mockupType}
                      customImageUrl={project.customImageUrl}
                      title={project.title}
                      interactive={false}
                    />
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#6E6A64] mb-2">
                    <span className="font-semibold text-[#D97200]">
                      {project.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.year}</span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-[#171717] group-hover:text-[var(--color-accent)] transition-colors mb-2.5 leading-snug">
                    {project.title}
                  </h3>

                  <p className="text-sm text-[#5C5955] leading-relaxed mb-5">
                    {project.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EFEAE3] flex items-center justify-between gap-3">
                  <div className="text-xs font-medium text-[#171717] tabular-nums">
                    {project.metrics[0]?.value}{' '}
                    <span className="text-[#6E6A64] font-normal">
                      {project.metrics[0]?.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:text-[var(--color-accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
