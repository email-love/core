import { c as B, l as M } from "./chunks/edsComponentEditing-DBGLived.js";
import { n as x } from "./chunks/edsContent-B48V_YkK.js";
const b = (e) => e === void 0 ? void 0 : JSON.parse(JSON.stringify(e)), f = (e, s) => (e?.blocks || []).findIndex((o) => o.id === s), w = (e, s) => Math.max(0, Math.min(s, e)), p = () => `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
function O(e, s = p()) {
  const o = B(e) ? {} : {
    ...Object.fromEntries(M(e).map((l) => [l.key, l.field?.starting_content === !0 ? b(l.field.default) : []])),
    // A new row starts transparent, as Beefree's do: the email's Content background shows through.
    ...e.localLayoutSupported === !0 ? { layout_style: x() } : {}
  };
  return { id: s, component: e.key, version: e.version, fields: o };
}
function j(e, s, o = null) {
  const l = [...e.blocks || []];
  return l.splice(o == null ? l.length : w(o, l.length), 0, b(s)), { ...e, blocks: l };
}
function $(e, s, o) {
  const l = f(e, s);
  return l < 0 ? e : y(e, s, l + o);
}
function y(e, s, o) {
  const l = f(e, s);
  if (l < 0) return e;
  const t = [...e.blocks], [u] = t.splice(l, 1);
  return t.splice(w(o, t.length), 0, u), { ...e, blocks: t };
}
function D(e, s, o = p()) {
  const l = f(e, s);
  if (l < 0) return e;
  const t = [...e.blocks];
  return t.splice(l + 1, 0, { ...b(t[l]), id: o }), { ...e, blocks: t };
}
function E(e, s) {
  return f(e, s) < 0 ? e : { ...e, blocks: e.blocks.filter((o) => o.id !== s) };
}
function F(e, s, o) {
  const l = f(e, s);
  if (l < 0) return e;
  const t = [...e.blocks], u = { ...t[l].fields, ...b(o) };
  for (const [a, k] of Object.entries(o || {})) k === void 0 && delete u[a];
  return t[l] = { ...t[l], fields: u }, { ...e, blocks: t };
}
function J(e, { subject: s, preheader: o } = {}) {
  return { ...e, ...s !== void 0 ? { subject: String(s) } : {}, ...o !== void 0 ? { preheader: String(o) } : {} };
}
function R({ document: e, historyLimit: s = 100, mergeWithin: o = 1e3, now: l = Date.now } = {}) {
  let t = b(e) || { subject: "", preheader: "", blocks: [] }, u = [], a = [], k = null, S = 0, g = null;
  const h = /* @__PURE__ */ new Set(), m = () => {
    for (const n of h) n(t);
  };
  function c(n, r = null) {
    const i = n(t);
    if (i === t) return t;
    const d = l();
    return r && r === k && d - S < o || (u.push(t), u.length > s && u.shift()), a = [], k = r, S = d, t = i, m(), t;
  }
  const v = (n, r) => (n.length && (r.push(t), t = n.pop(), k = null, m()), t);
  return {
    get document() {
      return t;
    },
    /** The selected section's id, or null: also once that section is gone (removed, or undone away). */
    get selected() {
      return f(t, g) < 0 ? null : g;
    },
    /** Select the section `id` (null for none). An id that isn't in the email changes nothing. Never an undo step. */
    select(n) {
      const r = n ?? null;
      r === this.selected || r !== null && f(t, r) < 0 || (g = r, m());
    },
    get canUndo() {
      return u.length > 0;
    },
    get canRedo() {
      return a.length > 0;
    },
    apply: c,
    /** A new section for `component`, at `index` (the end when there's none): its id. */
    insert(n, r = null, i = p()) {
      return c((d) => j(d, O(n, i), r)), i;
    },
    move: (n, r) => c((i) => $(i, n, r)),
    moveTo: (n, r) => c((i) => y(i, n, r)),
    /** A copy of the section `id` just after it: the copy's id. */
    duplicate(n, r = p()) {
      return c((i) => D(i, n, r)), r;
    },
    remove: (n) => c((r) => E(r, n)),
    setFields: (n, r, i = `fields:${n}`) => c((d) => F(d, n, r), i),
    setMeta: (n, r = "meta") => c((i) => J(i, n), r),
    undo: () => v(u, a),
    redo: () => v(a, u),
    subscribe(n) {
      return h.add(n), () => h.delete(n);
    }
  };
}
export {
  R as createEditor,
  D as duplicateBlock,
  j as insertBlock,
  $ as moveBlock,
  y as moveBlockTo,
  O as newBlock,
  p as newBlockId,
  E as removeBlock,
  F as setBlockFields,
  J as setMeta
};
