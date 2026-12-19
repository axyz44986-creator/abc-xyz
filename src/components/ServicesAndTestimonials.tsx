import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus, Minus } from 'lucide-react';
import { ServiceItem, TestimonialItem } from '../data/portfolioData';

interface ServicesAndTestimonialsProps {
  servicesSection: {
    eyebrow: string;
    heading: string;
    description: string;
    ctaLabel: string;
    items: ServiceItem[];
  };
  testimonialsSection: {
    eyebrow: string;
    heading: string;
    items: TestimonialItem[];
  };
  onRequestService: (serviceTitle: string) => void;
}

export default function ServicesAndTestimonials({
  servicesSection,
  testimonialsSection,
  onRequestService,
}: ServicesAndTestimonialsProps) {
  const services = servicesSection.items;
  const testimonials = testimonialsSection.items;

  const [expandedService, setExpandedService] = useState<string>(services[0]?.id ?? '');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    if (testimonialIdx >= testimonials.length && testimonials.length > 0) {
      setTestimonialIdx(0);
    }
  }, [testimonials.length, testimonialIdx]);

  const activeTestimonial = testimonials[testimonialIdx];

  const handlePrev = () => {
    if (testimonials.length === 0) return;
    setTestimonialIdx((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (testimonials.length === 0) return;
    setTestimonialIdx((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <>
      {/* Services Section */}
      <section id="services" className="bg-[#141414] text-white py-20 sm:py-24 lg:py-28">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Intro Column */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <p className="font-display font-bold text-[var(--color-accent)] text-xs tracking-[0.12em] uppercase mb-3">
                {servicesSection.eyebrow}
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.12] tracking-tight text-white mb-5 [text-wrap:balance]">
                {servicesSection.heading}
              </h2>
              <p className="text-[#A8A8A8] text-[15px] leading-[1.7] mb-7">
                {servicesSection.description}
              </p>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:opacity-90 text-white text-xs font-semibold tracking-[0.06em] uppercase px-5 py-3 rounded-[4px] transition-opacity whitespace-nowrap"
              >
                <span>{servicesSection.ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            {/* Right Interactive Expandable Accordion List */}
            <div className="lg:col-span-8 divide-y divide-white/[0.1] border-y border-white/[0.1]">
              {services.map((service) => {
                const isOpen = expandedService === service.id;
                return (
                  <div key={service.id} className="py-6">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setExpandedService(isOpen ? '' : service.id)}
                      className="w-full flex items-start justify-between gap-4 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-lg"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span className="font-mono text-sm text-[var(--color-accent)] font-semibold tabular-nums shrink-0">
                          {service.number}
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-xl sm:text-2xl text-white group-hover:text-[var(--color-accent)] transition-colors">
                            {service.title}
                          </h3>
                          <p className="text-sm text-[#A3A3A3] mt-1.5 max-w-xl leading-relaxed">
                            {service.shortDescription}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors mt-0.5 ${
                          isOpen
                            ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white'
                            : 'border-white/15 text-white/70 group-hover:border-white/40'
                        }`}
                      >
                        {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mt-5 pl-0 sm:pl-12 pt-5 border-t border-white/[0.07]">
                        <p className="text-[#CFCFCF] text-sm leading-relaxed mb-5 max-w-2xl">
                          {service.fullDescription}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
                          {service.deliverables.map((item, idx) => (
                            <div
                              key={`${item}-${idx}`}
                              className="flex items-center gap-2.5 text-sm text-[#E5E5E5]"
                            >
                              <span className="w-4 h-4 rounded-full bg-white/10 text-[var(--color-accent)] flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.07]">
                          <div className="flex items-center gap-4 text-xs text-[#A3A3A3] font-mono tabular-nums">
                            <span>Timeline: {service.typicalTimeline}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-white font-semibold">
                              {service.startingRate}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRequestService(service.title)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-accent)] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <span>Inquire About This Service</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Client Testimonials */}
      {activeTestimonial && (
        <section id="testimonials" className="bg-[#F3EFEA] pt-20 sm:pt-24 pb-10">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
            <div className="bg-white rounded-2xl border border-[#EAE4DC] p-7 sm:p-10 lg:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-6 border-b border-[#EFEAE3]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D97200] mb-2">
                    {testimonialsSection.eyebrow}
                  </p>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
                    {testimonialsSection.heading}
                  </h2>
                </div>

                {testimonials.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous testimonial"
                      className="w-10 h-10 rounded-full border border-[#DCD5CC] hover:border-[#171717] hover:bg-[#171717] hover:text-white text-[#171717] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next testimonial"
                      className="w-10 h-10 rounded-full border border-[#DCD5CC] hover:border-[#171717] hover:bg-[#171717] hover:text-white text-[#171717] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <blockquote className="font-display font-medium text-xl sm:text-2xl lg:text-[26px] leading-[1.45] text-[#171717] mb-8 max-w-4xl">
                &ldquo;{activeTestimonial.quote}&rdquo;
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#171717] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {activeTestimonial.initials}
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm text-[#171717]">
                      {activeTestimonial.author}
                    </div>
                    <div className="text-xs text-[#6E6A64]">
                      {activeTestimonial.role} · {activeTestimonial.company}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <span className="font-mono text-xs font-semibold text-[#D97200] tabular-nums">
                    Outcome: {activeTestimonial.outcome}
                  </span>

                  {testimonials.length > 1 && (
                    <div className="flex items-center gap-1.5" role="tablist" aria-label="Testimonials">
                      {testimonials.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={`View testimonial from ${item.author}`}
                          onClick={() => setTestimonialIdx(idx)}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === testimonialIdx
                              ? 'w-7 bg-[var(--color-accent)]'
                              : 'w-2 bg-[#DCD5CC] hover:bg-[#B8AFA4]'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
