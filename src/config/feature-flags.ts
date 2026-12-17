/**
 * Feature Flags
 *
 * Compile-time feature toggles for the Sonar Quiz System.
 * Set via environment variables at build time.
 */

// Vite injects this at build time from ENCRYPT_STORAGE env var
declare const __ENCRYPT_STORAGE__: boolean;

/**
 * Enable storage obfuscation for IndexedDB data
 *
 * When true: StudentRecord values are XOR-encoded with base64 before storage.
 * When false: Data stored as plain JSON objects (readable in DevTools).
 *
 * Turning the flag off requires data migration.
 * Use `window.SonarQuiz.migrateObfuscation()` (exported from src/index.ts) to convert existing data.
 *
 * Every Vite build obfuscates unless built with `ENCRYPT_STORAGE=false`
 * (`npm run build:dita:plain`). The `false` fallback below applies only where
 * the Vite define is absent, which is the Vitest lanes; they opt in by mocking
 * this module.
 *
 * When an obfuscating build opens the database it also obfuscates any plain
 * records an earlier build left (`plain-record-sweep.ts`).
 */
export const ENCRYPT_STORAGE: boolean =
  typeof __ENCRYPT_STORAGE__ !== 'undefined' ? __ENCRYPT_STORAGE__ : false;
