import markdown from '@eslint/markdown'
import type { Linter } from 'eslint'

// Opt-in: the recommended Markdown rules, under GFM rather than CommonMark.
// The docs use task lists and tables, and under CommonMark a `- [x]` item
// parses as a link reference, so every checklist entry reports a phantom
// "Label reference not found".
const config: Linter.Config[] = markdown.configs.recommended.map(preset => ({
  ...preset,
  name: 'ebalzan/markdown',
  language: 'markdown/gfm',
}))

export default config
