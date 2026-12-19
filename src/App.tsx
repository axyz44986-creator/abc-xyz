/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import FeaturedProjects from './components/FeaturedProjects';
import ServicesAndTestimonials from './components/ServicesAndTestimonials';
import BlogSection from './components/BlogSection';
import ContactFooter from './components/ContactFooter';
import AdminPanel from './components/AdminPanel';
import { ArticleModal, CaseStudyModal, CvModal } from './components/Modals';
import {
  BlogArticle,
  DEFAULT_SITE_CONTENT,
  ProjectItem,
  SiteContent,
  mergeWithDefaultContent,
} from './data/portfolioData';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/admin') ||
    window.location.hash.toLowerCase() === '#admin'
  );
}

export default function App() {
  const [siteContent, setSiteContent] = useState<SiteContent>(() =>
    structuredClone(DEFAULT_SITE_CONTENT)
  );
  const [adminOpen, setAdminOpen] = useState<boolean>(() => isAdminLocation());

  const [projectCategory, setProjectCategory] = useState<
    'All' | 'UI Design' | 'UX & Mobile' | 'Design Systems'
  >('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');

  // Load persisted CMS site content from Express API
  useEffect(() => {
    let cancelled = false;
    async function fetchContent() {
      try {
        const res = await fetch('/api/site-content');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.content) {
          setSiteContent(mergeWithDefaultContent(data.content));
        }
      } catch {
        // Fallback smoothly to DEFAULT_SITE_CONTENT
      }
    }
    fetchContent();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync dynamic brand accent color CSS custom property
  useEffect(() => {
    const accent = siteContent.brand.accentColor?.trim();
    if (accent) {
      document.documentElement.style.setProperty('--color-accent', accent);
    }
  }, [siteContent.brand.accentColor]);

  // Listen for browser back/forward or #admin hash navigation
  useEffect(() => {
    const syncRoute = () => setAdminOpen(isAdminLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openAdmin = () => {
    setAdminOpen(true);
    if (window.location.hash !== '#admin') {
      window.history.pushState(null, '', '#admin');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closeAdmin = () => {
    setAdminOpen(false);
    if (
      window.location.hash === '#admin' ||
      window.location.pathname.startsWith('/admin')
    ) {
      window.history.pushState(null, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenProjectById = (id: string) => {
    const match = siteContent.projectsSection.items.find((p) => p.id === id);
    if (match) setSelectedProject(match);
  };

  const handleRequestService = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (adminOpen) {
    return (
      <AdminPanel
        content={siteContent}
        onContentSaved={setSiteContent}
        onExit={closeAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F3EFEA] text-[#171717]">
      <Navbar
        brand={siteContent.brand}
        projects={siteContent.projectsSection.items}
        services={siteContent.servicesSection.items}
        onOpenCv={() => setCvModalOpen(true)}
        onOpenAdmin={openAdmin}
        onSelectProjectCategory={setProjectCategory}
        onOpenProjectById={handleOpenProjectById}
      />

      <main>
        <HeroSection
          hero={siteContent.hero}
          accentColor={siteContent.brand.accentColor}
        />
        <AboutSection
          about={siteContent.about}
          accentColor={siteContent.brand.accentColor}
        />
        <FeaturedProjects
          heading={siteContent.projectsSection.heading}
          projects={siteContent.projectsSection.items}
          activeCategory={projectCategory}
          onCategoryChange={setProjectCategory}
          onSelectProject={setSelectedProject}
        />
        <ServicesAndTestimonials
          servicesSection={siteContent.servicesSection}
          testimonialsSection={siteContent.testimonialsSection}
          onRequestService={handleRequestService}
        />
        <BlogSection
          blogSection={siteContent.blogSection}
          onSelectArticle={setSelectedArticle}
        />
      </main>

      <ContactFooter
        brand={siteContent.brand}
        contact={siteContent.contact}
        services={siteContent.servicesSection.items}
        preselectedService={preselectedService}
        onOpenCv={() => setCvModalOpen(true)}
        onOpenAdmin={openAdmin}
      />

      {/* Interactive Modals */}
      <CaseStudyModal
        project={selectedProject}
        projects={siteContent.projectsSection.items}
        onClose={() => setSelectedProject(null)}
        onNavigate={setSelectedProject}
        onInquire={handleRequestService}
      />
      <CvModal
        resume={siteContent.resume}
        isOpen={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
      />
      <ArticleModal
        article={selectedArticle}
        authorName={siteContent.resume.fullName}
        onClose={() => setSelectedArticle(null)}
      />
    </div>
  );
}
