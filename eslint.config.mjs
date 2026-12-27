import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

/** Dependencies point one way: app -> features -> entities -> shared. */
const forbid = (layer, targets) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: targets.map((target) => `@/${target}/*`),
            message: `${layer} must not import from ${targets.join(', ')}.`,
          },
        ],
      },
    ],
  },
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  forbid('shared', ['entities', 'features', 'app']),
  forbid('entities', ['features', 'app']),
  forbid('features', ['app']),
  globalIgnores(['.next/**', 'next-env.d.ts']),
]);
