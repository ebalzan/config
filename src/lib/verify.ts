import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type TypeScript from 'typescript'

// Two levels up from both src/lib and dist/lib.
const PKG: string = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
).name

const CODE_EXTS = ['js', 'mjs', 'cjs', 'ts', 'mts', 'cts']
// Formats that cannot import anything, so they can only hold a copy of the rules.
const STATIC_PRETTIER = [
  '.prettierrc',
  ...['json', 'json5', 'yaml', 'yml', 'toml'].map(e => `.prettierrc.${e}`),
]
const CODE_PRETTIER = CODE_EXTS.flatMap(e => [`prettier.config.${e}`, `.prettierrc.${e}`])
const LEGACY_ESLINT = [
  '.eslintrc',
  ...['js', 'cjs', 'json', 'yaml', 'yml'].map(e => `.eslintrc.${e}`),
]
const ESLINT = CODE_EXTS.map(e => `eslint.config.${e}`)

export interface Result {
  area: string
  ok: boolean
  message: string
}

interface Manifest {
  prettier?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

const pass = (area: string, message: string): Result => ({ area, ok: true, message })
const fail = (area: string, message: string): Result => ({ area, ok: false, message })

function present(dir: string, names: string[]) {
  return names.filter(name => existsSync(path.join(dir, name)))
}

function read(dir: string, name: string) {
  return readFileSync(path.join(dir, name), 'utf8')
}

function checkDependency(pkg: Manifest) {
  const declared = { ...pkg.dependencies, ...pkg.devDependencies }[PKG]
  return declared
    ? pass('dependency', `${PKG}@${declared}`)
    : fail('dependency', `add ${PKG} to devDependencies`)
}

function checkPrettier(dir: string, pkg: Manifest) {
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

function checkEslint(dir: string) {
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

// Whether a tsconfig reaches a shared one through its `extends`, following
// local files (tsconfig.build.json → tsconfig.json → the package).
function extendsShared(file: string, ts: typeof TypeScript, seen = new Set<string>()): boolean {
  if (seen.has(file) || !existsSync(file)) return false
  seen.add(file)
  const { config, error } = ts.readConfigFile(file, ts.sys.readFile)
  if (error) return false
  const parents: string[] = [config.extends ?? []].flat()
  return parents.some(parent => {
    if (parent.startsWith(`${PKG}/tsconfig/`)) return true
    if (!parent.startsWith('.')) return false
    const local = path.resolve(path.dirname(file), parent)
    return extendsShared(local.endsWith('.json') ? local : `${local}.json`, ts, seen)
  })
}

async function checkTypescript(dir: string) {
  const files = readdirSync(dir).filter(name => /^tsconfig(\..+)?\.json$/.test(name))
  if (!files.length) return [pass('typescript', 'no tsconfig*.json; skipped')]
  const { default: ts } = await import('typescript')
  return files.map(name =>
    extendsShared(path.join(dir, name), ts)
      ? pass('typescript', `${name} extends ${PKG}/tsconfig`)
      : fail(
          'typescript',
          `${name} must extend ${PKG}/tsconfig/*.json (directly or via a local tsconfig)`,
        ),
  )
}

export async function verify(dir: string): Promise<Result[]> {
  const manifest = path.join(dir, 'package.json')
  if (!existsSync(manifest)) return [fail('dependency', `no package.json in ${dir}`)]
  const pkg: Manifest = JSON.parse(readFileSync(manifest, 'utf8'))
  return [
    checkDependency(pkg),
    checkPrettier(dir, pkg),
    checkEslint(dir),
    ...(await checkTypescript(dir)),
  ]
}
