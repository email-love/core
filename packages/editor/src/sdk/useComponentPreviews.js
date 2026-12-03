import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPreparedComponentCache, preparedComponentKey } from '../components/eds2/editor/preparedComponents.js'
import { browserWorker, createRenderClient } from '../render/localPreview'

/**
 * The component list's previews, made in the browser: the Builder asks its server (hooks/usePreparedComponents.js), the
 * SDK has none. They render in a worker of their own, one at a time, so they never hold up or replace the email's own
 * render (the worker renders only the newest of what's waiting).
 */
export function useComponentPreviews({ ds, document }) {
  const [revision, setRevision] = useState(0)
  const { blocks, ...envelope } = document || {}
  const contextKey = document && ds ? JSON.stringify({ tokens: ds.tokens, envelope }) : ''
  const client = useMemo(() => createRenderClient({ createWorker: browserWorker }), [])
  useEffect(() => () => client.stop(), [client])
  const cache = useMemo(() => {
    const context = contextKey ? { designSystemId: ds.id ?? 'sdk', emailId: 'sdk', document: structuredClone(envelope), key: contextKey } : null
    return createPreparedComponentCache({ context, concurrency: 1, render: (_id, draft) => client.render({ ds, pinned: {}, document: draft }), onChange: () => setRevision(value => value + 1) })
  }, [contextKey, ds, client]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { cache.activate(); return () => cache.dispose() }, [cache])
  const components = ds?.components
  const resolve = useCallback(component => components?.find(candidate => candidate.key === component?.key && candidate.version === component?.version && preparedComponentKey(candidate) === preparedComponentKey(component)), [components])
  const prepare = useCallback((component, options) => {
    const current = resolve(component)
    return current ? cache.prepare(current, options) : Promise.resolve(null)
  }, [cache, resolve])
  const get = useCallback(component => {
    const current = resolve(component)
    return current ? cache.get(current) : null
  }, [cache, resolve])
  return { prepare, get, contextKey, revision }
}
