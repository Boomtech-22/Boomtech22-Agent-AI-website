import { useEffect } from 'react';

export interface PageSEOConfig {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  image?: string;
  schemas?: Record<string, unknown>[];
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function usePageSEO(config: PageSEOConfig): void {
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${config.path}`;
    const ogImage = config.image
      ? config.image.startsWith('http')
        ? config.image
        : `${origin}${config.image}`
      : `${origin}/src/assets/images/agency_studio_environment_1795425046179.jpg`;

    document.title = config.title;

    setMetaTag('name', 'description', config.description);
    setMetaTag('property', 'og:type', config.type || 'website');
    setMetaTag('property', 'og:title', config.title);
    setMetaTag('property', 'og:description', config.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('name', 'twitter:title', config.title);
    setMetaTag('name', 'twitter:description', config.description);
    setMetaTag('name', 'twitter:image', ogImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const existingSchemas = document.querySelectorAll('script[data-boomtech-schema="true"]');
    existingSchemas.forEach((node) => node.remove());

    if (config.schemas && config.schemas.length > 0) {
      config.schemas.forEach((schemaObj) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-boomtech-schema', 'true');
        script.textContent = JSON.stringify(schemaObj);
        document.head.appendChild(script);
      });
    }
  }, [config.title, config.description, config.path, config.type, config.image, config.schemas]);
}
