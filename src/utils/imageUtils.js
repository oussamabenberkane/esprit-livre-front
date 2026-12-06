import { API_BASE_URL } from '../services/apiConfig';

// URL version that changes once per hour: images stay in the browser cache
// (nginx sends max-age=3600) within the hour, and an updated cover shows up
// within at most an hour. Also bypasses old 7-day cached responses.
const IMAGE_VERSION_PERIOD_MS = 60 * 60 * 1000;
const imageRequestVersion = Math.floor(Date.now() / IMAGE_VERSION_PERIOD_MS);
const versionedImageUrl = (path) => `${API_BASE_URL}${path}?t=${imageRequestVersion}`;

/**
 * Get the full URL for a book cover image
 * @param {number|string} bookId - The book ID
 * @returns {string} The full URL to the book cover image
 */
export const getBookCoverUrl = (bookId) => {
  if (!bookId) {
    return null;
  }
  return versionedImageUrl(`/api/books/${bookId}/cover`);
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
