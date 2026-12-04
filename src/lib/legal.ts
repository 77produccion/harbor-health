import health from '../../content/legal/health.json';
import living from '../../content/legal/living.json';
import ui from '../../content/legal/ui.json';
import privacy from '../../content/legal/privacy.json';
import cookies from '../../content/legal/cookies.json';
import es from '../../content/legal/translations/es.json';
import nl from '../../content/legal/translations/nl.json';
import fr from '../../content/legal/translations/fr.json';
import pt from '../../content/legal/translations/pt.json';
import de from '../../content/legal/translations/de.json';
import pap from '../../content/legal/translations/pap.json';
import type { Locale } from './i18n';

export const termsDocuments = {
  'harbor-health': {
    ...health,
    brand: 'Harbor Health',
    route: '/en/legal/harbor-health/',
    description: 'Terms for using Harbor Health’s service for understanding laboratory results, including access, subscriptions, uploads and privacy.',
  },
  'harbor-living': {
    ...living,
    brand: 'Harbor Living',
    route: '/en/legal/harbor-living/',
    description: 'Webshop terms for Harbor Living and Harbor Family, including orders, delivery, subscriptions, withdrawal and disputes.',
  },
} as const;

export type TermsSlug = keyof typeof termsDocuments;
export const termsPages = Object.values(termsDocuments);
export const termsSlugs = Object.keys(termsDocuments) as TermsSlug[];
export const legalUI = ui;
export const privacyUI = privacy;
export const cookiesUI = cookies;
export const publicContactEmail = 'info@myharborliving.com';
export const privacyArticles = { 'harbor-living': 13, 'harbor-health': 9 } as const;
const translations = { es, nl, fr, pt, de, pap };

export function getTerms(locale: Locale, slug: TermsSlug) {
  const original = termsDocuments[slug];
  if (locale === 'en') return { ...original, partAReference: 'Article 16 of Part A' };

  const copy = translations[locale][slug === 'harbor-health' ? 'health' : 'living'];
  const { title, shop, version } = legalUI[locale];
  return {
    ...original,
    ...copy,
    partAReference: 'partAReference' in copy ? copy.partAReference : undefined,
    title: `${title} · ${original.brand}${slug === 'harbor-living' ? ` (${shop})` : ''}`,
    version,
  };
}

export function termsRoute(locale: Locale, slug: TermsSlug) {
  return `/${locale}/legal/${slug}/`;
}

export function privacyRoute(locale: Locale) {
  return `/${locale}/legal/privacy/`;
}

export function healthPrivacyRoute(locale: Locale) {
  return `/${locale}/legal/harbor-health-privacy/`;
}

export function cookiesRoute(locale: Locale) {
  return `/${locale}/legal/cookies/`;
}

export function relatedClause(slug: TermsSlug, label: string, locale: Locale) {
  if (slug === 'harbor-health' && label === '11.2') {
    return {
      text: getTerms(locale, slug).partAReference!,
      href: `${termsRoute(locale, 'harbor-living')}#article-16`,
    };
  }
  if (slug === 'harbor-living' && label === '2.3') {
    return { text: 'Harbor Health', href: termsRoute(locale, 'harbor-health') };
  }
}
