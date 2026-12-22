import { type Manifest, PKG } from './package.ts'
import { fail, pass } from './result.ts'

export function checkDependency(pkg: Manifest) {
  const declared = { ...pkg.dependencies, ...pkg.devDependencies }[PKG]
  return declared
    ? pass('dependency', `${PKG}@${declared}`)
    : fail('dependency', `add ${PKG} to devDependencies`)
}
