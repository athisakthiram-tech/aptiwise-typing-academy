import { describe, expect, it } from 'vitest';
import { absoluteUrl, footerNav, mainNav, site, TEST_DURATIONS } from '@/config/site';

describe('site config', () => {
  it('uses the academy subdomain, not the CRM root domain', () => {
    expect(site.url).toBe('https://academy.aptiwise.org');
  });

  it('builds absolute URLs on the production domain', () => {
    expect(absoluteUrl('/typing-test/1-minute/')).toBe('https://academy.aptiwise.org/typing-test/1-minute/');
  });

  it('offers the 15, 30, 60 and 120 second tests', () => {
    expect(TEST_DURATIONS).toEqual([15, 30, 60, 120]);
  });

  it('uses trailing-slash internal links (matches the static build)', () => {
    [...mainNav, ...footerNav].forEach((l) => expect(l.href).toMatch(/^\/.*\/$/));
  });
});
