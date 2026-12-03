function a(r, u = {}) {
  const s = (e) => ({ ...e, editing: e.editing || {} }), i = (r?.components || []).map(s), o = new Map(i.map((e) => [e.key, e])), c = /* @__PURE__ */ new Map();
  for (const [e, n] of Object.entries(u || {})) {
    const t = o.get(n.key);
    t && c.set(e, s({ ...t, ...n, id: t.id, key: t.key }));
  }
  return {
    tokens: r?.tokens,
    components: i,
    resolve(e, n) {
      const t = o.get(e);
      return t ? !n || Number(n) === Number(t.version) ? t : c.get(`${e}@${Number(n)}`) || { ...t, missingVersion: Number(n) } : null;
    }
  };
}
export {
  a as createDesignSystem
};
