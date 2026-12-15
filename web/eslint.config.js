import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

const layers = ['app', 'widgets', 'features', 'entities', 'shared']
// A slice is imported only through its index or server entry, and only from a layer above it.
const boundaries = layers.map((layer, i) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': ['error', { patterns: [
      ...(i > 0 ? [{ group: layers.slice(0, i).map((l) => `@/${l}/**`), message: `${layer} must not import from a layer above it.` }] : []),
      { regex: '^@/(widgets|features|entities)/[^/]+/(?!server$).+', message: 'Import the slice through its public entry.' },
    ] }],
  },
}))

const config = [{ ignores: ['.next/', 'next-env.d.ts'] }, ...next, ...typescript, ...boundaries]
export default config
