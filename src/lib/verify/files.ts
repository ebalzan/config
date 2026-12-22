import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

export const CODE_EXTS = ['js', 'mjs', 'cjs', 'ts', 'mts', 'cts']

export function present(dir: string, names: string[]) {
  return names.filter(name => existsSync(path.join(dir, name)))
}

export function read(dir: string, name: string) {
  return readFileSync(path.join(dir, name), 'utf8')
}
