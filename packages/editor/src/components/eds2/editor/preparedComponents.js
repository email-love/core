export const PREPARED_COMPONENT_ID = 'eds-prepared-component'

const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const canonical = value => Array.isArray(value) ? value.map(canonical) : plain(value)
  ? Object.fromEntries(Object.keys(value).sort().filter(key => value[key] !== undefined).map(key => [key, canonical(value[key])])) : value
const signature = value => JSON.stringify(canonical(value))

/** Body edits do not change component defaults. Foundations and document-level options do. */
export function preparationContext({ ds, emailId, document, appearance = 'light' }) {
  if (!ds || ds.id == null || emailId == null || !plain(document) || !plain(ds.tokens) || appearance !== 'light') return null
  const { blocks, ...envelope } = document
  const context = { designSystemId: ds.id, emailId, workspaceId: ds.workspace_id, tokens: ds.tokens, document: envelope, appearance }
  return { ...structuredClone(context), key: signature(context) }
}

export function preparedComponentKey(component) {
  if (!component || typeof component.key !== 'string' || !component.key || !Number.isInteger(component.version) || component.version < 1 || component.missingVersion) return null
  // A version identifies a frozen definition. Including its shape also prevents
  // an accidentally changed client definition from reusing old field bindings.
  return signature({ key: component.key, version: component.version, fields: component.fields, template: component.template, zone: component.zone })
}

function usableResult(response) {
  return typeof response?.html === 'string' && response.html.length > 0 && response.html.length <= 2_000_000
    && response.html.includes(`eds-block-${PREPARED_COMPONENT_ID}`)
    && Array.isArray(response.fieldMap) && response.fieldMap.every(field => plain(field) && field.block === PREPARED_COMPONENT_ID && typeof field.path === 'string')
    && !(response.mjmlErrors?.length)
}

/** A bounded cache owned by one editor context, never shared across emails or sessions. */
export function createPreparedComponentCache({ context, render, onChange = () => {}, concurrency = 2, maxEntries = 24, retryAfter = 5000, now = Date.now }) {
  const entries = new Map(), queue = []
  const parallel = Math.max(1, Math.min(4, concurrency)), limit = Math.max(parallel, maxEntries)
  let active = true, epoch = 0, running = 0
  const changed = () => { if (active) onChange() }
  const remove = entry => {
    entries.delete(entry.key)
    const index = queue.indexOf(entry)
    if (index >= 0) queue.splice(index, 1)
    entry.resolve(null)
  }
  const pump = () => {
    while (active && context && running < parallel && queue.length) {
      const entry = queue.shift(), started = epoch
      entry.status = 'loading'
      running++
      const block = { id: PREPARED_COMPONENT_ID, component: entry.component.key, version: entry.component.version, fields: {} }
      Promise.resolve().then(() => !active || epoch !== started ? null : render(context.designSystemId, { ...structuredClone(context.document), blocks: [block] }, { annotate: true, emailId: context.emailId }))
        .then(response => {
          if (!active || epoch !== started || entries.get(entry.key) !== entry) return
          if (!usableResult(response)) throw new Error('This component preview is unavailable.')
          entry.status = 'ready'
          entry.result = { html: response.html, fieldMap: structuredClone(response.fieldMap), sourceBlockId: PREPARED_COMPONENT_ID, contextHash: response.contextHash ?? null }
          entry.resolve(entry.result)
          changed()
        }).catch(() => {
          if (!active || epoch !== started || entries.get(entry.key) !== entry) return
          entry.status = 'error'
          entry.errorAt = now()
          entry.resolve(null)
          changed()
        }).finally(() => {
          // Disposed sessions cannot decrement a later session's in-flight count.
          if (epoch !== started) return
          running--
          pump()
        })
    }
  }
  const get = component => {
    const key = preparedComponentKey(component), entry = key && entries.get(key)
    if (!active || !entry) return null
    entry.usedAt = now()
    return { status: entry.status, ...entry.result }
  }
  return {
    contextKey: context?.key ?? '',
    get,
    prepare(component, { priority = false } = {}) {
      const key = preparedComponentKey(component)
      if (!active || !context || !key || (component.localLayoutSupported === true && /^ueds_layout_[1-6]$/.test(component.key))) return Promise.resolve(null)
      let entry = entries.get(key)
      if (entry) {
        entry.usedAt = now()
        if (entry.status === 'error' && now() - entry.errorAt >= retryAfter) { remove(entry); entry = null }
        else {
          if (priority && entry.status === 'queued') { queue.splice(queue.indexOf(entry), 1); queue.unshift(entry) }
          return entry.promise
        }
      }
      if (entries.size >= limit) {
        const evictable = [...entries.values()].filter(value => value.status !== 'loading').sort((a, b) => a.usedAt - b.usedAt)
        if (!evictable.length) return Promise.resolve(null)
        remove(evictable[0])
      }
      let resolve
      const promise = new Promise(done => { resolve = done })
      entry = { key, component: structuredClone(component), status: 'queued', usedAt: now(), promise, resolve }
      entries.set(key, entry)
      priority ? queue.unshift(entry) : queue.push(entry)
      pump()
      return promise
    },
    forBlock(block, component) {
      if (!plain(block) || !plain(block.fields) || Object.keys(block.fields).length || Object.keys(block).some(key => !['id', 'component', 'version', 'fields', 'name'].includes(key))) return null
      if (block.component !== component?.key || block.version !== component?.version || typeof block.id !== 'string' || !block.id) return null
      const entry = get(component)
      if (entry?.status !== 'ready') return null
      return { html: entry.html, sourceBlockId: entry.sourceBlockId, fieldMap: entry.fieldMap.map(field => ({ ...field, block: block.id })), renderedBlock: structuredClone(block), structure: `${context.key}:${preparedComponentKey(component)}` }
    },
    activate() { active = true },
    dispose() {
      active = false
      epoch++
      running = 0
      for (const entry of entries.values()) entry.resolve(null)
      entries.clear()
      queue.length = 0
    },
  }
}
