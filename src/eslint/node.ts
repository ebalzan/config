import globals from 'globals'
import base, { CODE_FILES } from './base.ts'
import type { Linter } from 'eslint'

export { CODE_FILES }

// base + the Node.js globals, for services and scripts.
const config: Linter.Config[] = [
  ...base,
  { name: 'ebalzan/node', files: CODE_FILES, languageOptions: { globals: globals.node } },
]

export default config
