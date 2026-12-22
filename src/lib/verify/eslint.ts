import { CODE_EXTS, present, read } from './files.ts'
import { PKG } from './package.ts'
import { fail, pass } from './result.ts'

const LEGACY_ESLINT = [
  '.eslintrc',
  ...['js', 'cjs', 'json', 'yaml', 'yml'].map(e => `.eslintrc.${e}`),
]
const ESLINT = CODE_EXTS.map(e => `eslint.config.${e}`)

export function checkEslint(dir: string) {
  const legacy = present(dir, LEGACY_ESLINT)
  if (legacy.length)
    return fail('eslint', `${legacy.join(', ')} is legacy config; use eslint.config.*`)
  const files = present(dir, ESLINT)
  const [file] = files
  if (files.length !== 1 || !file)
    return fail('eslint', `expected one eslint.config.*, found ${files.length}`)
  return read(dir, file).includes(`${PKG}/eslint/`)
    ? pass('eslint', `${file} extends ${PKG}/eslint`)
    : fail('eslint', `${file} does not import a ${PKG}/eslint/* preset`)
}
