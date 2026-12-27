import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { MODULE_CATEGORIES, MODULES } from '../src/modules'

it('peraturan mengenali setiap e-modul asal', () => {
  const rules = readFileSync('firestore.rules', 'utf8')
  for (const m of MODULES) expect(rules).toContain(`'${m.id}'`)
})

it.each(MODULES)('e-modul $id lengkap', async (m) => {
  expect(MODULE_CATEGORIES).toContain(m.category)
  const { default: d } = await m.load()
  const questions = [...d.quiz, ...d.sections.flatMap((s) => s.blocks).filter((b) => b.kes).map((b) => b.kes)]
  for (const q of questions) { expect(q.o[q.a]).toBeTruthy(); expect(new Set(q.o).size).toBe(q.o.length); expect(q.e).toBeTruthy() }
  for (const b of d.sections.flatMap((s) => s.blocks)) expect(Object.keys(b)).toHaveLength(1)
  expect(d.refs.every(([, u]) => u.startsWith('https://'))).toBe(true)
})
