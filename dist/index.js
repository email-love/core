import { r as x, s as S } from "./chunks/render-Yj_A5r4E.js";
import { createDesignSystem as A } from "./design-system.js";
import { c as W } from "./chunks/preview-K0N52pgu.js";
import { D as L, r as P } from "./chunks/preview-K0N52pgu.js";
import { createEditor as X, duplicateBlock as Y, insertBlock as Z, moveBlock as F, moveBlockTo as q, newBlock as G, newBlockId as H, removeBlock as Q, setBlockFields as R, setMeta as U } from "./editing.js";
const I = 50, B = 256 * 1024, _ = /* @__PURE__ */ new Set(["id", "component", "version", "fields", "showWhen"]), w = (n, e) => JSON.stringify(n) === JSON.stringify(e);
function C(n, e, { savedName: u, draftName: c } = {}) {
  if (!n || !e) return null;
  for (const l of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(e)]))
    if (!["blocks", "subject", "preheader"].includes(l) && !w(n[l], e[l])) return null;
  const s = [], r = {};
  c !== void 0 && c !== u && (r.name = c), (e.subject || "") !== (n.subject || "") && (r.subject = e.subject || ""), (e.preheader || "") !== (n.preheader || "") && (r.preview = e.preheader || ""), Object.keys(r).length && s.push({ type: "setMeta", ...r });
  const d = n.blocks || [], t = e.blocks || [], o = new Map(d.map((l) => [l.id, l])), f = new Set(t.map((l) => l.id));
  if (f.size !== t.length) return null;
  for (const l of d) f.has(l.id) || s.push({ type: "remove", blockId: l.id });
  const k = d.map((l) => l.id).filter((l) => f.has(l));
  for (let l = 0; l < t.length; l++) {
    const i = t[l], a = l === 0 ? null : t[l - 1].id, j = () => k.splice(a === null ? 0 : k.indexOf(a) + 1, 0, i.id), h = o.get(i.id);
    if (!h) {
      s.push({ type: "insert", block: i, afterBlockId: a }), j();
      continue;
    }
    if (Object.keys(i).some((p) => !_.has(p)) || h.component !== i.component || h.version !== i.version) return null;
    const y = k.indexOf(i.id);
    (a === null ? y === 0 : k[y - 1] === a) || (k.splice(y, 1), j(), s.push({ type: "move", blockId: i.id, afterBlockId: a })), w(h.showWhen ?? null, i.showWhen ?? null) || s.push({ type: "showWhen", blockId: i.id, value: i.showWhen ?? null });
    const v = h.fields || {}, b = i.fields || {};
    for (const p of /* @__PURE__ */ new Set([...Object.keys(v), ...Object.keys(b)]))
      if (!w(v[p], b[p])) {
        if (!Object.hasOwn(b, p)) return null;
        s.push({ type: "set", blockId: i.id, path: p, value: b[p] });
      }
  }
  return s.length > I || JSON.stringify(s).length > B ? null : s;
}
const O = /^[a-zA-Z0-9_-]{1,40}$/, g = (n) => n === null || typeof n == "string" && O.test(n), m = (n) => n !== null && typeof n == "object" && !Array.isArray(n);
function J(n) {
  if (!Array.isArray(n) || !n.length || n.length > I) return null;
  try {
    if (JSON.stringify(n).length > B) return null;
  } catch {
    return null;
  }
  for (const e of n) {
    if (!m(e)) return null;
    if (e.type === "setMeta") {
      if (["name", "subject", "preview"].some((u) => e[u] !== void 0 && typeof e[u] != "string")) return null;
      continue;
    }
    if (e.type === "insert") {
      if (!m(e.block) || !O.test(e.block.id || "") || typeof e.block.component != "string" || !m(e.block.fields || {}) || !g(e.afterBlockId ?? null)) return null;
      continue;
    }
    if (!O.test(e.blockId || "")) return null;
    if (e.type !== "remove") {
      if (e.type === "move") {
        if (!g(e.afterBlockId ?? null)) return null;
        continue;
      }
      if (e.type === "set") {
        if (typeof e.path != "string" || !/^[a-zA-Z_]\w{0,80}$/.test(e.path) || ["__proto__", "prototype", "constructor"].includes(e.path) || !Object.hasOwn(e, "value")) return null;
        continue;
      }
      if (e.type === "showWhen") {
        if (e.value !== null && !m(e.value)) return null;
        continue;
      }
      return null;
    }
  }
  return n;
}
function z(n, e, { name: u } = {}) {
  const c = structuredClone(n);
  c.blocks = c.blocks || [];
  let s = u;
  const r = (t) => c.blocks.findIndex((o) => o.id === t), d = (t, o) => {
    const f = o === null ? 0 : r(o);
    c.blocks.splice(o === null ? 0 : f < 0 ? c.blocks.length : f + 1, 0, t);
  };
  for (const t of e || [])
    if (t.type === "setMeta")
      t.name !== void 0 && (s = t.name), t.subject !== void 0 && (c.subject = t.subject), t.preview !== void 0 && (c.preheader = t.preview);
    else if (t.type === "remove") {
      const o = r(t.blockId);
      o >= 0 && c.blocks.splice(o, 1);
    } else if (t.type === "insert")
      r(t.block.id) < 0 && d(structuredClone(t.block), t.afterBlockId);
    else if (t.type === "move") {
      const o = r(t.blockId);
      if (o < 0) continue;
      const [f] = c.blocks.splice(o, 1);
      d(f, t.afterBlockId);
    } else if (t.type === "set") {
      const o = c.blocks[r(t.blockId)];
      o && (o.fields = { ...o.fields || {}, [t.path]: structuredClone(t.value) });
    } else if (t.type === "showWhen") {
      const o = c.blocks[r(t.blockId)];
      o && t.value ? o.showWhen = structuredClone(t.value) : o && delete o.showWhen;
    }
  return { document: c, name: s };
}
async function N(n, e, { mode: u = "export", ...c } = {}) {
  const s = typeof n?.resolve == "function" ? n : A(n);
  return x(s, W(e), { mjml2html: S, mode: u, ...c });
}
export {
  L as DocumentError,
  z as applyDocumentOps,
  W as cleanDocument,
  J as cleanLiveOps,
  A as createDesignSystem,
  X as createEditor,
  C as documentOps,
  Y as duplicateBlock,
  Z as insertBlock,
  F as moveBlock,
  q as moveBlockTo,
  G as newBlock,
  H as newBlockId,
  Q as removeBlock,
  N as renderEmail,
  P as renderPreview,
  R as setBlockFields,
  U as setMeta
};
