import type { AccountType } from '@easyfactura/shared-types';
import { hashEmailForAds } from './analytics-user-data';

/**
 * Events pushed to the GTM dataLayer. GTM decides which tags fire for each one,
 * and Consent Mode keeps them from storing cookies until the visitor accepts.
 */
type AnalyticsEvent =
  | {
      event: 'sign_up';
      method: 'email';
      account_type: string;
      user_data?: { sha256_email_address: string };
    }
  | { event: 'cta_click'; cta_location: string; cta_text: string; link_url: string }
  | { event: 'invoice_confirmed' }
  | { event: 'plan_change'; plan_slug: string; previous_plan_slug: string | null };

export function trackEvent(payload: AnalyticsEvent): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/**
 * The hashed email feeds Google Ads enhanced conversions. The Google Ads tag only
 * sends it when the visitor granted ad_user_data consent.
 */
export async function trackSignUp(accountType: AccountType, email: string): Promise<void> {
  const sha256EmailAddress = await hashEmailForAds(email);
  trackEvent({
    event: 'sign_up',
    method: 'email',
    account_type: accountType.toLowerCase(),
    ...(sha256EmailAddress && { user_data: { sha256_email_address: sha256EmailAddress } }),
  });
}

/** Activation signal: fires on every confirmation; Google Ads counts it once per click. */
export function trackInvoiceConfirmed(): void {
  trackEvent({ event: 'invoice_confirmed' });
}

export function trackPlanChange(planSlug: string, previousPlanSlug: string | null): void {
  trackEvent({ event: 'plan_change', plan_slug: planSlug, previous_plan_slug: previousPlanSlug });
}
