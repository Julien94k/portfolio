import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const snippet = readFileSync(new URL('../../nginx/snippets/security-headers.conf', import.meta.url), 'utf8')
const policy = /add_header Content-Security-Policy "([^"]+)"/.exec(snippet)?.[1] ?? ''
const directives = new Map(
  policy.split(';').map((part) => {
    const [name, ...values] = part.trim().split(/\s+/)
    return [name, values] as const
  }),
)

describe('politique de sécurité du contenu', () => {
  it('est présente', () => {
    expect(policy).not.toBe('')
  })

  it('limite les scripts à ce domaine', () => {
    expect(directives.get('script-src')).toEqual(["'self'"])
  })

  it('n’autorise ni code en ligne ni eval ni domaine tiers', () => {
    expect(policy).not.toContain('unsafe-inline')
    expect(policy).not.toContain('unsafe-eval')
    expect(policy).not.toMatch(/https?:|\*/)
  })
})
