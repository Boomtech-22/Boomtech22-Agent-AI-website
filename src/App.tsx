import React, { useEffect, useState } from 'react';
import { DEFAULT_CMS_CONTENT } from './data/defaultCmsData.ts';
import type { CmsContent } from './types/agency.ts';
import { TopBar } from './components/TopBar.tsx';
import { Footer } from './components/Footer.tsx';
import { LiveChatWidget } from './components/LiveChatWidget.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { WorkPage } from './pages/WorkPage.tsx';
import { PricingPage } from './pages/PricingPage.tsx';
import { BlogPage } from './pages/BlogPage.tsx';
import { FaqPage } from './pages/FaqPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { BookConsultationPage } from './pages/BookConsultationPage.tsx';
import { ClientPortalPage } from './pages/ClientPortalPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { initAnalyticsTags } from './utils/analytics.ts';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(typeof window !== 'undefined' ? window.location.pathname : '/'),
  );
  const [cms, setCms] = useState<CmsContent>(DEFAULT_CMS_CONTENT);

  useEffect(() => {
    fetch('/api/cms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CmsContent | null) => {
        if (data && data.settings) {
          setCms(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    initAnalyticsTags(cms.settings);
  }, [cms.settings]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (targetPath: string) => {
    const next = normalizePath(targetPath);
    if (next !== currentPath) {
      window.history.pushState({}, '', next);
      setCurrentPath(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    if (currentPath === '/') {
      return <HomePage cms={cms} onNavigate={navigate} />;
    }
    if (currentPath === '/about') {
      return <AboutPage cms={cms} onNavigate={navigate} />;
    }
    if (currentPath === '/services') {
      return <ServicesPage cms={cms} onNavigate={navigate} />;
    }
    if (currentPath === '/work') {
      return <WorkPage cms={cms} onNavigate={navigate} />;
    }
    if (currentPath === '/pricing') {
      return <PricingPage cms={cms} onNavigate={navigate} />;
    }
    if (currentPath === '/blog') {
      return <BlogPage cms={cms} onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/blog/')) {
      const slug = decodeURIComponent(currentPath.slice('/blog/'.length));
      return <BlogPage cms={cms} slug={slug} onNavigate={navigate} />;
    }
    if (currentPath === '/faq') {
      return <FaqPage cms={cms} onNavigate={navigate} />;
    }
    if (currentPath === '/contact') {
      return <ContactPage cms={cms} />;
    }
    if (currentPath === '/book-consultation') {
      return <BookConsultationPage cms={cms} />;
    }
    if (currentPath === '/portal') {
      return <ClientPortalPage />;
    }
    if (currentPath === '/admin') {
      return <AdminDashboardPage cms={cms} onCmsUpdated={setCms} />;
    }
    return <HomePage cms={cms} onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#090A0D] focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>

      <TopBar currentPath={currentPath} onNavigate={navigate} />

      <main id="main-content" className="flex-1">
        {renderPage()}
      </main>

      <Footer settings={cms.settings} onNavigate={navigate} />

      <LiveChatWidget />
    </div>
  );
}
