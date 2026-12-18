import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'path';
import { readFileSync } from 'fs';
import { createHash } from 'crypto';

const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf-8')) as {
  version: string;
};

/**
 * Stands in for the build id until the bundle exists. Eight characters, the
 * length of the id, so the source map's columns stay right after the swap.
 */
const BUILD_ID_PLACEHOLDER = 'QDBLDID0';

export default defineConfig(({ command }) => ({
  define: {
    __BUILD_ID__: JSON.stringify(command === 'build' ? BUILD_ID_PLACEHOLDER : 'development'),
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [buildIdFromBundle()],
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      name: 'SonarQuiz',
      // One output: the script the Oxygen template loads with a <script> tag
      formats: ['iife'],
      fileName: () => 'sonar-quiz.iife.js',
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
}));

/**
 * The build id in the info tooltip is the first 8 hex digits of a SHA-256 over
 * the finished bundle, not a date and not a hash of the inputs. The same
 * bundle always gets the same id, so CI can compare the committed template
 * script with a fresh build (check:template-script), and a change that leaves
 * the bundle's bytes alone, such as a test-only dependency update, leaves the
 * id alone too.
 */
function buildIdFromBundle(): Plugin {
  return {
    name: 'qd-build-id-from-bundle',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') continue;
        if (!output.code.includes(BUILD_ID_PLACEHOLDER)) {
          this.error(`Build id placeholder not found in ${output.fileName}`);
        }
        const id = createHash('sha256')
          .update(output.code.replace(/\r\n/g, '\n'))
          .digest('hex')
          .slice(0, 8);
        output.code = output.code.split(BUILD_ID_PLACEHOLDER).join(id);
      }
    },
  };
}
