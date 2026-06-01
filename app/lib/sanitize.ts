/**
 * HTML sanitization utility using DOMPurify.
 * Used to safely render TipTap rich text content on the public site.
 */

import DOMPurify from 'isomorphic-dompurify'

const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'br',
  'strong', 'em', 'u', 's',
  'ul', 'ol', 'li',
  'a', 'img',
  'pre', 'code', 'blockquote',
  'div', 'span',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'hr',
  'sub', 'sup',
]

const ALLOWED_ATTRS = [
  'href', 'src', 'alt', 'class',
  'style', 'target', 'rel',
  'width', 'height',
]

/**
 * Sanitize HTML string for safe rendering.
 * Strips all tags and attributes not in the allowlist.
 */
export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ALLOWED_ATTRS,
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['target'],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):)/i,
  })
}
