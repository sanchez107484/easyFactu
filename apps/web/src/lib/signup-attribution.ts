import type { SignupAttribution } from '@easyfactura/shared-types';

const STORAGE_KEY = 'nf_signup_attribution';

const UTM_PARAMS = {
  utm_source: 'utmSource',
  utm_medium: 'utmMedium',
  utm_campaign: 'utmCampaign',
  utm_term: 'utmTerm',
  utm_content: 'utmContent',
} as const satisfies Record<string, keyof SignupAttribution>;

/** Only one click id comes per ad click, so a new one replaces all previous ids. */
function readAdClickIds(search: string): Pick<SignupAttribution, 'gclid' | 'gbraid' | 'wbraid'> {
  const params = new URLSearchParams(search);
  const gclid = params.get('gclid');
  const gbraid = params.get('gbraid');
  const wbraid = params.get('wbraid');
  if (!gclid && !gbraid && !wbraid) return {};
  return {
    gclid: gclid ?? undefined,
    gbraid: gbraid ?? undefined,
    wbraid: wbraid ?? undefined,
  };
}

function readUtmParams(search: string): Partial<SignupAttribution> {
  const params = new URLSearchParams(search);
  const utms: Partial<SignupAttribution> = {};
  for (const [param, field] of Object.entries(UTM_PARAMS)) {
    const value = params.get(param);
    if (value) utms[field] = value;
  }
  return utms;
}

/** Referrers from our own site say nothing about where the visitor came from. */
function externalReferrer(referrer: string, currentHost: string): string | undefined {
  if (!referrer) return undefined;
  try {
    return new URL(referrer).host === currentHost ? undefined : referrer;
  } catch {
    return undefined;
  }
}

function isSignupAttribution(value: unknown): value is SignupAttribution {
  return typeof value === 'object' && value !== null && 'landingUrl' in value;
}

export function readSignupAttribution(): SignupAttribution | undefined {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return isSignupAttribution(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function writeSignupAttribution(attribution: SignupAttribution): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    // Storage blocked (private mode): registration still works without attribution.
  }
}

/**
 * UTMs and landing page keep the first touch and are never overwritten.
 * Google Ads click ids keep the latest ad click, which is what Ads credits.
 */
export function captureVisitAttribution(): void {
  const { href, search, host } = window.location;
  const clickIds = readAdClickIds(search);
  const stored = readSignupAttribution();
  if (stored) {
    if (Object.keys(clickIds).length > 0) writeSignupAttribution({ ...stored, ...clickIds });
    return;
  }
  writeSignupAttribution({
    landingUrl: href,
    referrer: externalReferrer(document.referrer, host),
    ...readUtmParams(search),
    ...clickIds,
    firstVisitAt: new Date().toISOString(),
  });
}
