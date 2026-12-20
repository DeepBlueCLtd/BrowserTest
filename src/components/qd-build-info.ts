/**
 * Build Info Component
 *
 * Displays a small info icon (i) that shows build information on hover.
 * Tooltip shows: app name, version and build id (a fingerprint of the source,
 * not a date, so builds are reproducible).
 *
 * @element qd-build-info
 *
 * @example
 * ```html
 * <qd-build-info></qd-build-info>
 * ```
 */

import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';

// Type declaration for Vite build-time constant
declare const __BUILD_ID__: string;
declare const __APP_VERSION__: string;

/**
 * Build info component with tooltip
 */
@customElement('qd-build-info')
export class QdBuildInfo extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      position: relative;
    }

    .info-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      /* 24 px: the WCAG 2.2 minimum target size (audit F9) */
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--qd-color-neutral, #6c757d);
      color: var(--qd-color-on-accent, white);
      font-size: 13px;
      font-weight: bold;
      font-style: italic;
      font-family: Georgia, serif;
      cursor: help;
      user-select: none;
      border: none;
      padding: 0;
    }

    .info-icon:hover {
      background: var(--qd-color-neutral-strong, #5a6268);
    }

    .tooltip {
      position: absolute;
      top: 50%;
      right: 100%;
      transform: translateY(-50%);
      margin-right: 8px;
      padding: 8px 12px;
      background: var(--qd-color-text, #333);
      color: var(--qd-color-on-accent, white);
      font-size: 11px;
      font-style: normal;
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
      border-radius: 4px;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transition:
        opacity 0.2s,
        visibility 0.2s;
      z-index: 1000;
      pointer-events: none;
    }

    .tooltip::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 100%;
      transform: translateY(-50%);
      border: 5px solid transparent;
      border-left-color: var(--qd-color-text, #333);
    }

    .info-icon:hover + .tooltip,
    .info-icon:focus + .tooltip {
      opacity: 1;
      visibility: visible;
    }

    /* Escape hides it until focus leaves (WCAG 1.4.13) */
    .info-icon + .tooltip.dismissed {
      opacity: 0;
      visibility: hidden;
    }

    .tooltip-line {
      display: block;
      line-height: 1.4;
    }
  `;

  /** Hidden by Escape until the button loses focus */
  @state() private dismissed = false;

  private handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') this.dismissed = true;
  };

  private handleBlur = (): void => {
    this.dismissed = false;
  };

  render() {
    const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'development';
    const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'development';

    return html`
      <button
        type="button"
        class="info-icon"
        aria-label="Build information"
        aria-describedby="build-tip"
        @keydown=${this.handleKeydown}
        @blur=${this.handleBlur}
      >
        i
      </button>
      <div class="tooltip ${this.dismissed ? 'dismissed' : ''}" id="build-tip" role="tooltip">
        <span class="tooltip-line">BrowserTest, from Deep Blue C Ltd</span>
        <span class="tooltip-line">Version ${version}, build ${buildId}</span>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-build-info': QdBuildInfo;
  }
}
