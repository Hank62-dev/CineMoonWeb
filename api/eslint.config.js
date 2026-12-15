import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

const forbid = (message, ...regexes) => ({ 'no-restricted-imports': ['error', { patterns: regexes.map((regex) => ({ regex, message })) }] })

export default defineConfig([
  globalIgnores(['dist', 'drizzle']),
  js.configs.recommended,
  tseslint.configs.recommended,
  { files: ['src/modules/*/domain/**'], rules: forbid('Domain depends on nothing outside itself.', '/(application|infrastructure|presentation)/', '/database/', '^@nestjs', '^drizzle') },
  { files: ['src/modules/*/application/**'], rules: forbid('Application depends only on domain.', '/(infrastructure|presentation)/', '/database/', '^@nestjs', '^drizzle') },
  { files: ['src/modules/*/presentation/**'], rules: forbid('Presentation talks to use cases.', '/infrastructure/', '/database/', '^drizzle') },
])
