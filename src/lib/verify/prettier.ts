import { CODE_EXTS, present, read } from './files.ts'
import { type Manifest, PKG } from './package.ts'
import { fail, pass } from './result.ts'

// Formats that cannot import anything, so they can only hold a copy of the rules.
const STATIC_PRETTIER = [
  '.prettierrc',
  ...['json', 'json5', 'yaml', 'yml', 'toml'].map(e => `.prettierrc.${e}`),
]
const CODE_PRETTIER = CODE_EXTS.flatMap(e => [`prettier.config.${e}`, `.prettierrc.${e}`])

export function checkPrettier(dir: string, pkg: Manifest) {
  const statics = present(dir, STATIC_PRETTIER)
  if (statics.length) {
    return fail('prettier', `${statics.join(', ')} cannot extend ${PKG}; delete it`)
  }
  const shared = `${PKG}/prettier`
  if (pkg.prettier === shared) return pass('prettier', `package.json → ${shared}`)
  if (pkg.prettier !== undefined) {
    return fail('prettier', `package.json "prettier" must be "${shared}"`)
  }
  const files = present(dir, CODE_PRETTIER)
  const [file] = files
  if (files.length !== 1 || !file) {
    return fail(
      'prettier',
      `set package.json "prettier" to "${shared}", or spread it in prettier.config.mjs`,
    )
  }
  return read(dir, file).includes(shared)
    ? pass('prettier', `${file} extends ${shared}`)
    : fail('prettier', `${file} does not import ${shared}`)
}
