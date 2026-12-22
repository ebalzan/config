import { readFileSync } from 'node:fs'

// Three levels up from both src/lib/verify and dist/lib/verify.
export const PKG: string = JSON.parse(
  readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'),
).name

export interface Manifest {
  prettier?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}
