/**
 * Find the open <qd-modal>. Each dialog component renders its qd-modal in
 * its own shadow root (the native <dialog> needs no move to document.body),
 * so the search walks shadow roots.
 */
export function findOpenModal(root: Document | ShadowRoot = document): Element | null {
  const direct = root.querySelector('qd-modal[open]');
  if (direct) return direct;
  for (const host of Array.from(root.querySelectorAll('*'))) {
    if (host.shadowRoot) {
      const found = findOpenModal(host.shadowRoot);
      if (found) return found;
    }
  }
  return null;
}
