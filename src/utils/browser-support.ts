/**
 * Which browsers the course can run in.
 *
 * Firefox treats every file:// page as a site of its own, on purpose (Mozilla bug 1730419):
 * a student's login and answers on one page do not exist on the next. Nothing in the page can
 * change that, so a course opened from a folder in Firefox takes no login.
 */

/** Shown in place of the login panel. */
export const BROWSER_NOTICE_TEXT =
  'This course does not work in Firefox, which would lose your login and answers between pages. Open this course in Chrome or Edge.';

/** Shown above a quiz table, in place of the prompt to log in. */
export const BROWSER_QUIZ_NOTICE_TEXT =
  'Open this course in Chrome or Edge to answer these questions.';

/** True when this browser cannot keep a student's work from page to page. */
export function isUnsupportedBrowser(
  userAgent: string = navigator.userAgent,
  protocol: string = window.location.protocol,
): boolean {
  return protocol === 'file:' && /\bFirefox\//.test(userAgent);
}
