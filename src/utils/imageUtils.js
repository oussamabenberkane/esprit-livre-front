import { API_BASE_URL } from '../services/apiConfig';

// A per-app-load URL version bypasses responses cached by older releases.
// The API also sends no-store for these mutable image endpoints going forward.
const imageRequestVersion = Date.now();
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
