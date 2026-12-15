import { API_BASE_URL } from '../services/apiConfig';

// URL version that changes once per hour: images stay in the browser cache
// (nginx sends max-age=3600) within the hour, and an updated cover shows up
// within at most an hour. Used only when a book's last update time is unknown.
const IMAGE_VERSION_PERIOD_MS = 60 * 60 * 1000;
const imageRequestVersion = Math.floor(Date.now() / IMAGE_VERSION_PERIOD_MS);
const versionedImageUrl = (path) => `${API_BASE_URL}${path}?t=${imageRequestVersion}`;

// Book id -> the book's updatedAt. Every cover change in the admin updates the
// book's updatedAt, so a cover URL carrying it (?v=) never shows a stale image
// and nginx lets browsers keep it for a month. Kept in localStorage so pages
// that only know a book id (cart, orders) reuse the same cached URL.
const COVER_VERSIONS_KEY = 'el_cover_versions';
const coverVersions = new Map();
try {
  const saved = JSON.parse(localStorage.getItem(COVER_VERSIONS_KEY) || '{}');
  Object.entries(saved).forEach(([id, version]) => coverVersions.set(String(id), version));
} catch {
  // Private mode or corrupted value: start empty
}

let saveTimer = null;
const scheduleSave = () => {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      localStorage.setItem(COVER_VERSIONS_KEY, JSON.stringify(Object.fromEntries(coverVersions)));
    } catch {
      // Storage full or unavailable: versions stay in memory for this visit
    }
  }, 500);
};

const isBook = (value) =>
  value.id != null &&
  typeof value.updatedAt === 'string' &&
  typeof value.coverImageUrl === 'string' &&
  value.coverImageUrl.includes('/books/');

/**
 * Record the update time of every book found in an API response, so its cover
 * URL stays the same until the book changes. Returns the response unchanged.
 * @param {*} data - Parsed JSON from the API (book, list, page, pack, order...)
 * @returns {*} data
 */
export const rememberCoverVersions = (data) => {
  let changed = false;
  const seen = new Set();
  const walk = (value, depth) => {
    if (!value || typeof value !== 'object' || depth > 6 || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      value.forEach((item) => walk(item, depth + 1));
      return;
    }
    if (isBook(value) && coverVersions.get(String(value.id)) !== value.updatedAt) {
      coverVersions.set(String(value.id), value.updatedAt);
      changed = true;
    }
    Object.values(value).forEach((child) => {
      if (child && typeof child === 'object') walk(child, depth + 1);
    });
  };
  walk(data, 0);
  if (changed) scheduleSave();
  return data;
};

// Covers shown small (cards, cart, lists, pack pages) ask the API for a copy at most this wide:
// about 40 KB instead of up to 240 KB, still sharp on phone screens. One width for the whole
// site, so a cover downloaded once is reused from the browser cache on every page.
export const SMALL_COVER_WIDTH = 400;

/**
 * Get the full URL for a book cover image
 * @param {number|string} bookId - The book ID
 * @param {'small'|'full'} [size='small'] - 'small' for covers shown small (the light copy),
 *   'full' only where the cover is shown large (the book page)
 * @returns {string} The cover URL: stable until the book changes when its update time is known
 */
export const getBookCoverUrl = (bookId, size = 'small') => {
  if (!bookId) {
    return null;
  }
  const width = size === 'full' ? '' : `w=${SMALL_COVER_WIDTH}&`;
  const version = coverVersions.get(String(bookId));
  if (version) {
    return `${API_BASE_URL}/api/books/${bookId}/cover?${width}v=${encodeURIComponent(version)}`;
  }
  return `${API_BASE_URL}/api/books/${bookId}/cover?${width}t=${imageRequestVersion}`;
};

/**
 * Get the full URL for an author picture
 * @param {number|string} authorId - The author ID
 * @returns {string} The full URL to the author picture
 */
export const getAuthorPictureUrl = (authorId) => {
  if (!authorId) {
    return null;
  }
  return versionedImageUrl(`/api/authors/${authorId}/picture`);
};

/**
 * Get the full URL for a category/tag image
 * @param {number|string} tagId - The tag/category ID
 * @returns {string} The full URL to the category image
 */
export const getCategoryImageUrl = (tagId) => {
  if (!tagId) {
    return null;
  }
  return versionedImageUrl(`/api/tags/${tagId}/image`);
};

/**
 * Get the URL of a pack's own photo, or null when the pack has none
 * @param {Object} pack - Pack from the API ({ id, coverUrl, lastModifiedDate })
 * @returns {string|null} The photo URL; it changes whenever the pack is edited, so a new photo shows at once
 */
export const getPackPhotoUrl = (pack) => {
  if (!pack?.id || !pack.coverUrl) {
    return null;
  }
  return `${API_BASE_URL}/api/book-packs/${pack.id}/cover?v=${encodeURIComponent(pack.lastModifiedDate || '')}`;
};
