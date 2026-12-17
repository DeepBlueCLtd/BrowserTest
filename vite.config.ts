import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import { readFileSync, readdirSync } from 'fs';
import { createHash } from 'crypto';

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8')) as {
  version: string;
};

export default defineConfig(({ command, mode }) => {
  // Only enable dts plugin for library builds (not Storybook)
  // Storybook sets mode to 'production' but doesn't define build.lib
  const isLibraryBuild = command === 'build' && !process.env.STORYBOOK;

  // Read ENCRYPT_STORAGE from environment (default: false)
  const encryptStorage = process.env.ENCRYPT_STORAGE === 'true';

  // The build id shown in the info tooltip is a fingerprint of the inputs, not
  // a date: the same source always builds the same bytes, so CI can check the
  // committed template script against a fresh build (check:template-script).
  const buildId = sourceFingerprint(encryptStorage);

  return {
    define: {
      __BUILD_ID__: JSON.stringify(buildId),
      __APP_VERSION__: JSON.stringify(pkg.version),
      __ENCRYPT_STORAGE__: JSON.stringify(encryptStorage),
    },
    plugins: [
      // Only generate declaration files during library build, not Storybook
      ...(isLibraryBuild
        ? [
            dts({
              insertTypesEntry: true,
              rollupTypes: true,
            }),
          ]
        : []),
    ],
    build: {
      lib: {
        entry: resolve(__dirname, 'src/index.ts'),
        name: 'SonarQuiz',
        formats: ['iife', 'es'],
        fileName: (format) => {
          if (format === 'iife') return 'sonar-quiz.iife.js';
          if (format === 'es') return 'sonar-quiz.esm.js';
          return `sonar-quiz.${format}.js`;
        },
      },
      rollupOptions: {
        output: {
          // Ensure clean global name for IIFE
          name: 'SonarQuiz',
          // Preserve exports for ESM
          exports: 'named',
        },
      },
      sourcemap: true,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: false, // Keep console for debugging
          drop_debugger: true,
        },
        mangle: {
          keep_classnames: true, // Preserve class names for custom elements
        },
      },
      target: 'es2022',
    },
    optimizeDeps: {
      include: ['lit'],
    },
    server: {
      port: 3000,
      open: true,
    },
  };
});

/**
 * First 8 hex digits of a SHA-256 over everything that decides the bundle's
 * bytes: src/, the build config and package-lock.json (which carries the
 * version and the locked dependencies, so an edit to package.json's scripts
 * does not count), plus the storage flag. Line endings are normalised so a
 * Windows checkout gets the same id.
 */
function sourceFingerprint(encryptStorage: boolean): string {
  const files = (dir: string): string[] =>
    readdirSync(resolve(__dirname, dir), { withFileTypes: true })
      .flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))
      .sort();
  const hash = createHash('sha256');
  for (const file of [...files('src'), 'package-lock.json', 'vite.config.ts', 'tsconfig.json']) {
    hash.update(`${file}\0`);
    hash.update(readFileSync(resolve(__dirname, file), 'utf-8').replace(/\r\n/g, '\n'));
    hash.update('\0');
  }
  hash.update(`encrypt=${encryptStorage}`);
  return hash.digest('hex').slice(0, 8);
}
