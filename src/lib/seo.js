import { useEffect } from 'react';

const BASE_URL = 'https://gitwrapped.kalpakps.site';

/**
 * Updates document title, meta description, and canonical link for client-side navigation.
 */
export function usePageMeta({ title, description, path = '/', noindex = false }) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (title) {
      document.title = title;
    }

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', description);
    }

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      const normalizedPath = path === '/' ? '/' : path.replace(/\/+$/, '');
      canonical.setAttribute('href', `${BASE_URL}${normalizedPath}`);
    }

    const robots = document.querySelector('meta[name="robots"]');
    if (robots) {
      robots.setAttribute(
        'content',
        noindex
          ? 'noindex, follow'
          : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
    }
  }, [title, description, path, noindex]);
}
