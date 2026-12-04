const GMAIL_DOMAINS = new Set(['gmail.com', 'googlemail.com']);

/** Google's normalization: trimmed, lowercase, and no dots in the local part of Gmail addresses. */
function normalizeEmailForAds(email: string): string {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0) return normalized;
  const localPart = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  return GMAIL_DOMAINS.has(domain) ? `${localPart.replace(/\./g, '')}@${domain}` : normalized;
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * SHA-256 of the normalized email, so the plain address never reaches the dataLayer.
 * Returns undefined where Web Crypto is unavailable (non-secure context); the
 * conversion is then sent without enhanced data.
 */
export async function hashEmailForAds(email: string): Promise<string | undefined> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) return undefined;
  try {
    const bytes = new TextEncoder().encode(normalizeEmailForAds(email));
    return toHex(await window.crypto.subtle.digest('SHA-256', bytes));
  } catch {
    return undefined;
  }
}
