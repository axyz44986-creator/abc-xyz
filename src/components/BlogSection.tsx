import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BlogArticle, getSafeUrl } from '../data/portfolioData';

interface BlogSectionProps {
  blogSection: {
    eyebrow: string;
    heading: string;
    description: string;
    items: BlogArticle[];
  };
  onSelectArticle: (article: BlogArticle) => void;
}

function ArticleThumbnail({ src, title }: { src: string; title: string }) {
  const [errored, setErrored] = useState(false);
  const safeSrc = getSafeUrl(src);

  if (errored || !safeSrc) {
    return (
      <div className="w-full h-full bg-[#E8E2DA] flex items-center justify-center p-6 text-center">
        <span className="font-display font-bold text-sm text-[#5C5955]">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export default function BlogSection({
  blogSection,
  onSelectArticle,
}: BlogSectionProps) {
  return (
    <section id="blog" className="bg-[#F3EFEA] pt-14 pb-24 sm:pb-28">
      <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D97200] mb-2">
              {blogSection.eyebrow}
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-[40px] text-[#171717] tracking-tight">
              {blogSection.heading}
            </h2>
          </div>
          <p className="text-sm text-[#5C5955] max-w-md">{blogSection.description}</p>
        </div>

        {blogSection.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAE4DC] p-10 text-center text-sm text-[#6E6A64]">
            No articles published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {blogSection.items.map((article) => (
              <article
                key={article.id}
                className="group bg-white rounded-2xl overflow-hidden border border-[#EAE4DC] hover:border-[#D4CCC1] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#EAE4DC]">
                    <ArticleThumbnail src={article.image} title={article.title} />
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-[#6E6A64] mb-3">
                      <span className="font-semibold text-[#D97200]">
                        {article.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>

                    <h3 className="font-display font-bold text-lg text-[#171717] group-hover:text-[var(--color-accent)] transition-colors leading-snug mb-3">
                      {article.title}
                    </h3>

                    <p className="text-sm text-[#5C5955] leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#171717] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                  >
                    <span>Read Article</span>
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
