import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { trackConversionEvent } from '../utils/analytics.ts';

interface TopBarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Work', path: '/work' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Blog', path: '/blog' },
  { label: 'FAQ', path: '/faq' },
  { label: 'Contact', path: '/contact' },
];

export const TopBar: React.FC<TopBarProps> = ({ currentPath, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const handleCtaClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    trackConversionEvent('cta_click', { location: 'header', label: 'Book a Free Consultation' });
    onNavigate('/book-consultation');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#090A0D]/95 backdrop-blur-sm border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="whitespace-nowrap shrink-0 focus-visible:rounded-md"
            aria-label="Boomtech22 Agency Home"
          >
            <BrandLogo inverted />
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath === item.path || currentPath.startsWith(`${item.path}/`);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#D4A24E] border-[#D4A24E]'
                      : 'text-slate-300 border-transparent hover:text-white hover:border-neutral-500'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/book-consultation"
              onClick={handleCtaClick}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Book a Free Consultation
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-neutral-700 text-slate-200 hover:bg-neutral-800 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-neutral-800 bg-[#090A0D] px-4 py-4">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.path === '/'
                    ? currentPath === '/'
                    : currentPath === item.path || currentPath.startsWith(`${item.path}/`);
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-neutral-800 text-[#D4A24E]'
                        : 'text-slate-200 hover:bg-neutral-800/70 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a
                href="/portal"
                onClick={(e) => handleLinkClick(e, '/portal')}
                className={`px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                  currentPath === '/portal'
                    ? 'bg-neutral-800 text-[#D4A24E]'
                    : 'text-slate-200 hover:bg-neutral-800/70 hover:text-white'
                }`}
              >
                Client Portal
              </a>
              <div className="pt-3 mt-2 border-t border-neutral-800">
                <a
                  href="/book-consultation"
                  onClick={handleCtaClick}
                  className="w-full inline-flex items-center justify-center px-4 py-3 text-base font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors"
                >
                  Book a Free Consultation
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#090A0D]/95 backdrop-blur-sm border-t border-neutral-800 px-4 py-2">
        <a
          href="/book-consultation"
          onClick={handleCtaClick}
          className="w-full inline-flex items-center justify-center h-11 px-4 text-sm font-semibold text-[#090A0D] bg-[#D4A24E] hover:bg-[#C8943E] rounded-lg transition-colors whitespace-nowrap"
        >
          Book Consultation
        </a>
      </div>
    </>
  );
};
