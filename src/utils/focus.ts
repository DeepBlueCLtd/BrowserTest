/**
 * Focus helpers shared by components.
 */

/**
 * Whether keyboard focus has been lost: it is on the page body, or still
 * inside the login form that has just hidden itself (issue #124, WCAG 2.4.3).
 */
export function isFocusLost(): boolean {
  const active = document.activeElement;
  return !active || active === document.body || active.tagName === 'QD-LOGIN';
}
