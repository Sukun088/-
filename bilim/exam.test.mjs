import { registerHooks } from 'node:module'
import { test } from 'node:test'
import assert from 'node:assert/strict'

// Next.js resolves extensionless imports. Use the same source files in Node 24.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === './practice' || specifier === './questions') {
      return next(specifier + '.ts', context)
    }
    return next(specifier, context)
  }
})
const { paper, mins, labels } = await import('./app/examData.ts')
hooks.deregister()

// Run from bilim/ with: node --test exam.test.mjs
test('every section has a bilingual label and its own time limit', () => {
  assert.deepEqual(mins, [30, 60, 30, 60, 35])
  assert.equal(labels.length, mins.length)
  for (const label of labels) assert.match(label, /^[^|]+\|[^|]+$/)
})

for (const ky of [false, true]) {
  const language = ky ? 'KY' : 'RU'
  test(language + ': a saved seed reproduces the questions and answer order', () => {
    const first = paper(ky, 42)
    assert.notDeepEqual(paper(ky, 43), first)
    assert.deepEqual(paper(ky, 42), first)
  })

  test(language + ': 200 exam variants have complete sections and valid answer keys', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const sections = paper(ky, seed)
      assert.equal(sections.length, 5, 'seed ' + seed)
      sections.forEach((items, section) => {
        const where = `seed ${seed}, section ${section + 1}`
        assert.equal(items.length, 30, where)
        items.forEach(({ title, choices, correct }, index) => {
          const at = `${where}, question ${index + 1}`
          assert.ok(title.trim(), at)
          assert.equal(choices.length, section === 1 ? 5 : 4, at)
          const normalized = choices.map(choice => choice.trim())
          assert.ok(normalized.every(Boolean), at)
          assert.equal(new Set(normalized).size, choices.length, at)
          assert.ok(Number.isInteger(correct) && correct >= 0 && correct < choices.length, at)
        })
      })
    }
  })
}
