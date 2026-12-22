import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { checkDependency } from './dependency.ts'
import { checkEslint } from './eslint.ts'
import type { Manifest } from './package.ts'
import { checkPrettier } from './prettier.ts'
import { fail, type Result } from './result.ts'
import { checkTypescript } from './typescript.ts'

export type { Result } from './result.ts'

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
