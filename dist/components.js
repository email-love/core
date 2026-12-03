const y = Object.freeze(["text", "rich_text", "link", "image", "select", "color", "boolean", "number", "list", "code"]), k = Object.freeze(["header", "hero", "content", "ecommerce", "conversion", "structure", "footer"]), m = (e) => !!e && typeof e == "object" && !Array.isArray(e), p = (e) => typeof e == "string" && e.trim() !== "";
function f(e, t) {
  if (!Array.isArray(e)) return [`${t} must be a list`];
  const n = [], c = /* @__PURE__ */ new Set();
  return e.forEach((s, o) => {
    if (!m(s) || !p(s.key)) {
      n.push(`${t}[${o}] needs a key`);
      return;
    }
    const r = `${t} "${s.key}"`;
    c.has(s.key) && n.push(`${r} is there twice`), c.add(s.key), y.includes(s.type) || n.push(`${r} has the type "${s.type}": use ${y.join(", ")}`), p(s.label) || n.push(`${r} needs a label`), s.type === "select" && !(Array.isArray(s.options) && s.options.length) && n.push(`${r} needs options`), s.type === "list" && n.push(...f(s.item_fields, `${r} item_fields`));
  }), n;
}
const b = "its template must start with <mj-wrapper> or <mj-section>";
function d(e) {
  if (!m(e)) return ["must be an object"];
  const t = [];
  return p(e.name) || t.push("needs a name"), e.version !== void 0 && !(Number.isInteger(e.version) && e.version > 0) && t.push("version must be a whole number from 1"), p(e.template) ? /^\s*<mj-(wrapper|section)[\s>]/.test(e.template) || t.push(b) : t.push("needs a template (MJML)"), [...t, ...f(e.fields, "fields")];
}
function A(e, t = []) {
  const n = Array.isArray(e?.components) ? e.components : [], c = new Set(n.map((u) => u?.key)), s = [], o = [], r = [];
  for (const [u, i] of (Array.isArray(t) ? t : [t]).entries()) {
    const a = m(i) && p(i.key) ? i.key : null;
    if (!a) {
      o.push({ component: null, message: `components[${u}] needs a key` });
      continue;
    }
    if (c.has(a)) {
      o.push({ component: a, message: "the design system already has a component with this key" });
      continue;
    }
    const h = d(i);
    if (h.length) {
      h.forEach((l) => o.push({ component: a, message: l }));
      continue;
    }
    c.add(a), s.push(a), r.push({ ...i, version: i.version || 1 });
  }
  return { designSystem: { ...e, components: [...n, ...r] }, added: s, problems: o };
}
export {
  k as CATEGORIES,
  y as FIELD_TYPES,
  b as TEMPLATE_START,
  A as addComponents,
  d as componentProblems
};
