/**
 * Sonar Quiz System - Entry Point
 *
 * Offline-first interactive quiz and analysis platform for DITA-published content.
 *
 * @packageDocumentation
 */

import { bootstrap } from './init/bootstrap.js';
import { info } from './utils/logger.js';
import { readDOMConfig } from './config/dom-config-reader.js';

// window.SonarQuiz: the IIFE's global. It is not an integration API: the
// script runs itself on DOMContentLoaded. Only what a maintainer types into
// the DevTools console is exposed (docs/MAINTAINERS.md).
export { setDebugMode } from './utils/logger.js';

export const VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'development';
/** Fingerprint of the built bundle (see vite.config.ts). */
export const BUILD_ID = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'development';

// Declared globals injected by Vite `define` at build time (see vite.config.ts).
// VERSION comes from package.json so it cannot drift from the release tag.
declare const __BUILD_ID__: string;
declare const __APP_VERSION__: string;

/**
 * Auto-initialize on DOMContentLoaded
 *
 * System always initializes when script loads. Configuration is read from
 * hidden DOM elements injected by DITA publishing (see dom-config-reader.ts).
 */
if (typeof window !== 'undefined') {
  const init = () => {
    info('Auto-initializing Sonar Quiz System');

    // Read configuration from hidden DOM elements
    const domConfig = readDOMConfig();

    // Bootstrap with DOM config
    bootstrap({
      dbName: domConfig.dbName,
      statusPanelContainer: domConfig.statusPanelContainer,
      autoEnhanceQuizTables: true,
      autoEnhanceAnalysisTables: true,
      autoEnhanceHomeBadges: true,
    }).catch((err) => {
      console.error('[FATAL] Bootstrap failed:', err);
    });
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void init());
  } else {
    // DOM already loaded
    void init();
  }
}
