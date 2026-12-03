import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderEmail, cleanDocument } from '@email-love/core'
import { starterDesignSystem, starterEmails } from '@email-love/core/starter'
import { addComponents } from '@email-love/core/components'
import { checkDesignSystem } from '@email-love/core/format'
import { plainTextOf } from '@email-love/core/plain-text'

const designSystem = starterDesignSystem()

test('the starter’s four emails render to HTML with no errors', async () => {
  const emails = starterEmails()
  assert.equal(emails.length, 4)
  for (const { name, document } of emails) {
    const { ok, html, errors } = await renderEmail(designSystem, cleanDocument(document))
    assert.equal(ok, true, `${name}: ${JSON.stringify(errors)}`)
    assert.match(html, /^<!doctype html>/i, name)
    assert.ok(plainTextOf(html).length > 100, name)
  }
})

test('the starter is a sound design system', async () => {
  const { ok, problems } = await checkDesignSystem(designSystem)
  assert.equal(ok, true, JSON.stringify(problems.slice(0, 5)))
})

test('your own component renders beside the starter’s', async () => {
  const own = { key: 'acme_banner', name: 'Banner', category: 'hero', template: '<mj-section><mj-column><mj-text>{{headline}}</mj-text></mj-column></mj-section>', fields: [{ key: 'headline', type: 'text', label: 'Headline' }] }
  const { designSystem: ds, problems } = addComponents(designSystem, [own])
  assert.deepEqual(problems, [])
  const { html } = await renderEmail(ds, { format: 'eds-email/1', subject: 'Hi', preheader: '', blocks: [{ id: 'b1', component: 'acme_banner', version: 1, fields: { headline: 'Our own row' } }] })
  assert.match(html, /Our own row/)
})
