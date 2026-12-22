import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import type TypeScript from 'typescript'
import { PKG } from './package.ts'
import { fail, pass } from './result.ts'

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

export async function checkTypescript(dir: string) {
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
