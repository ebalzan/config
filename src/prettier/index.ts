import type { Config } from 'prettier'

// The one Prettier config. A repo with no overrides points at it from
// package.json ("prettier": "@ebalzan/config/prettier"); one with overrides
// spreads it in prettier.config.mjs.
const config: Config = {
  printWidth: 100,
  tabWidth: 2,
  singleQuote: true,
  bracketSameLine: true,
  trailingComma: 'all',
  semi: false,
  bracketSpacing: true,
  arrowParens: 'avoid',
}

export default config
