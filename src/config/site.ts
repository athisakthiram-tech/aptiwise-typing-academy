/**
 * Single source of truth for site-wide settings.
 * Pages, the header, the footer and the typing test all read from here.
 */
export const site = {
  name: 'AptiWise Type',
  fullName: 'AptiWise Typing Academy',
  url: 'https://academy.aptiwise.org',
  description:
    'Free typing speed test and touch-typing practice. No sign-up, no download: open the page and start typing.',
  repoUrl: 'https://github.com/athisakthiram-tech/aptiwise-typing-academy',
} as const;

export type NavLink = { label: string; href: string };

export const mainNav: NavLink[] = [
  { label: 'Test', href: '/typing-test/' },
  { label: 'Academy', href: '/lessons/' },
  { label: 'Progress', href: '/progress/' },
  { label: 'About', href: '/about/' },
];

export const footerNav: NavLink[] = [
  { label: 'About', href: '/about/' },
  { label: 'Privacy Policy', href: '/privacy/' },
  { label: 'Terms', href: '/terms/' },
  { label: 'Contact', href: '/contact/' },
];

/** Test lengths offered in the duration picker, in seconds. */
export const TEST_DURATIONS = [15, 30, 60, 120] as const;
export type TestDuration = (typeof TEST_DURATIONS)[number];

export const LANGUAGES = [{ id: 'english', label: 'English' }] as const;
export type LanguageId = (typeof LANGUAGES)[number]['id'];

/** Builds an absolute URL on the production domain (used for canonical and Open Graph tags). */
export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}
