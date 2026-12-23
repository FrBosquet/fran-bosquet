import nextVitals from 'eslint-config-next/core-web-vitals'
import prettier from 'eslint-plugin-prettier/recommended'
import tailwind from 'eslint-plugin-tailwindcss'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    '.next/**',
    '.pnpm-store/**',
    'next-env.d.ts',
    'components/ui/**',
    'next.config.js'
  ]),
  ...nextVitals,
  ...tailwind.configs['flat/recommended'],
  prettier,
  {
    rules: {
      'prettier/prettier': [
        'error',
        { trailingComma: 'none', singleQuote: true, semi: false, tabWidth: 2 }
      ],
      quotes: ['error', 'single'],
      'no-console': 'error',
      'jsx-a11y/alt-text': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/jsx-sort-props': [
        'warn',
        {
          callbacksLast: true,
          shorthandFirst: true,
          shorthandLast: false,
          ignoreCase: true,
          noSortAlphabetically: false,
          reservedFirst: true
        }
      ]
    }
  }
])
