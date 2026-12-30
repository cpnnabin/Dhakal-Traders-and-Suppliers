import { useEffect, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';

const setMeta = (selector, attr, key, content) => {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const setLink = (rel, href, extra = {}) => {
  if (!href) return;
  const sel = extra.type
    ? `link[rel="${rel}"][type="${extra.type}"]`
    : `link[rel="${rel}"]`;
  let el = document.head.querySelector(sel);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    Object.entries(extra).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

/**
 * Dynamically applies DB-backed SEO metadata and Schema.org JSON-LD `@graph`
 * for search browsers and AI agents (ChatGPT, Claude, DeepSeek, Perplexity, Gemini).
 */
export default function SeoHead({ currentRoute }) {
  const [bundle, setBundle] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(`${AppConstants.baseUrl}/api/seo`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json?.success && json.data) setBundle(json.data);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!bundle?.settings) return;
    const { settings, keywordsText, jsonLd } = bundle;
    const cleanPath = (currentRoute || '/').split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
    const hasDedicatedMeta =
      /^\/(?:blog|news-events)\/[a-z0-9-]+$/i.test(cleanPath) ||
      /^\/product\/\d+$/i.test(cleanPath) ||
      cleanPath.startsWith('/about-us/') ||
      cleanPath.startsWith('/facilities/') ||
      ['/timur', '/timur-achar', '/kiwi', '/aalu', '/suntala', '/shop', '/contact', '/about-us', '/chairman', '/news-events'].includes(cleanPath);
    const canonical = `${settings.canonicalBaseUrl}${cleanPath === '/' ? '/' : cleanPath}`;

    if (!hasDedicatedMeta) {
      document.title = settings.siteTitle || document.title;
      setMeta('meta[name="description"]', 'name', 'description', settings.metaDescription);
      setMeta('meta[property="og:title"]', 'property', 'og:title', settings.siteTitle);
      setMeta('meta[property="og:description"]', 'property', 'og:description', settings.metaDescription);
      setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', settings.siteTitle);
      setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', settings.metaDescription);
      if (settings.ogImage) {
        const absImg = /^https?:\/\//i.test(settings.ogImage)
          ? settings.ogImage
          : `${settings.canonicalBaseUrl}${settings.ogImage.startsWith('/') ? '' : '/'}${settings.ogImage}`;
        setMeta('meta[property="og:image"]', 'property', 'og:image', absImg);
        setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', absImg);
      }
    }

    setMeta('meta[name="keywords"]', 'name', 'keywords', keywordsText);
    setMeta('meta[name="author"]', 'name', 'author', settings.authorName);
    setMeta('meta[name="robots"]', 'name', 'robots', settings.robotsPolicy);
    setMeta('meta[name="geo.region"]', 'name', 'geo.region', settings.geoRegion);
    setMeta('meta[name="geo.placename"]', 'name', 'geo.placename', settings.geoPlacename || settings.locationText);
    setMeta('meta[name="geo.position"]', 'name', 'geo.position', `${settings.geoLat};${settings.geoLng}`);
    setMeta('meta[name="ICBM"]', 'name', 'ICBM', `${settings.geoLat}, ${settings.geoLng}`);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
    setLink('canonical', canonical);
    setLink('alternate', '/llms.txt', { type: 'text/plain', title: 'LLMs Context for AI Agents' });

    if (jsonLd) {
      let script = document.getElementById('dhakal-seo-jsonld');
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = 'dhakal-seo-jsonld';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    }
  }, [bundle, currentRoute]);

  return null;
}
