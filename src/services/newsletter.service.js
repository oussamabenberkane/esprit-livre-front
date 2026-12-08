// Newsletter consent API: thank-you page and the pages opened from e-mail links.
import { API_BASE_URL, getDefaultHeaders } from './apiConfig';

const post = async (path, body) => {
  const response = await fetch(`${API_BASE_URL}/api/newsletter/${path}`, {
    method: 'POST',
    headers: getDefaultHeaders(),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = new Error(`Newsletter ${path} failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

/** The exact consent wording to display, with its version (sent back with each consent). */
export const getConsentText = async (lang) => {
  const response = await fetch(`${API_BASE_URL}/api/newsletter/consent-text?lang=${encodeURIComponent(lang || 'fr')}`, {
    headers: getDefaultHeaders(),
  });
  if (!response.ok) throw new Error(`Consent text unavailable (${response.status})`);
  return response.json();
};

/** { whatsapp, email, whatsappPhoneEdited }: statuses (SUBSCRIBED, PENDING, UNSUBSCRIBED) or null. */
export const getSubscriptionState = (orderUniqueId, phone) => post('status', { orderUniqueId, phone });

/**
 * @param {Object} p
 * @param {string} p.orderUniqueId
 * @param {string} p.phone phone typed at checkout (proves the order)
 * @param {boolean} p.whatsapp
 * @param {string|null} p.whatsappPhone another number than the order's, or null
 * @param {string|null} p.email
 * @param {string} p.version consent text version shown
 * @param {string} p.lang
 */
export const subscribeToNewReleases = (p) => post('subscribe', p);

export const confirmEmailSubscription = (token) => post('confirm', { token });

export const unsubscribeFromNewReleases = (token) => post('unsubscribe', { token });

export const rejoinNewReleases = (token, version) => post('rejoin', { token, version });
