import { l as U, k as D, S as E, p as L, q as k, m as I, r as $, s as F, R as P } from "./index-Bj5LntFb.js";
const G = (e) => typeof e == "string" ? new TextEncoder().encode(e) : new Uint8Array(e), M = (e) => e.map((t) => (t >>> 0).toString(16).padStart(8, "0")).join(""), m = (e, t) => e << t | e >>> 32 - t, h = (e, t) => e >>> t | e << 32 - t;
function A(e) {
  const t = e.length, n = t * 8, r = Math.ceil((t + 9) / 64) * 64, a = new Uint8Array(r);
  a.set(e), a[t] = 128;
  const c = new DataView(a.buffer);
  return c.setUint32(r - 8, Math.floor(n / 4294967296)), c.setUint32(r - 4, n >>> 0), c;
}
function R(e) {
  const t = A(e), n = new Int32Array(80);
  let [r, a, c, s, f] = [1732584193, 4023233417, 2562383102, 271733878, 3285377520];
  for (let g = 0; g < t.byteLength; g += 64) {
    for (let o = 0; o < 16; o++) n[o] = t.getInt32(g + o * 4);
    for (let o = 16; o < 80; o++) n[o] = m(n[o - 3] ^ n[o - 8] ^ n[o - 14] ^ n[o - 16], 1);
    let d = r, x = a, l = c, u = s, i = f;
    for (let o = 0; o < 80; o++) {
      const [b, v] = o < 20 ? [x & l | ~x & u, 1518500249] : o < 40 ? [x ^ l ^ u, 1859775393] : o < 60 ? [x & l | x & u | l & u, 2400959708] : [x ^ l ^ u, 3395469782], S = m(d, 5) + b + i + v + n[o] | 0;
      i = u, u = l, l = m(x, 30), x = d, d = S;
    }
    r = r + d | 0, a = a + x | 0, c = c + l | 0, s = s + u | 0, f = f + i | 0;
  }
  return M([r, a, c, s, f]);
}
const q = [1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298];
function j(e) {
  const t = A(e), n = new Int32Array(64), r = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
  for (let a = 0; a < t.byteLength; a += 64) {
    for (let i = 0; i < 16; i++) n[i] = t.getInt32(a + i * 4);
    for (let i = 16; i < 64; i++) {
      const o = h(n[i - 15], 7) ^ h(n[i - 15], 18) ^ n[i - 15] >>> 3, b = h(n[i - 2], 17) ^ h(n[i - 2], 19) ^ n[i - 2] >>> 10;
      n[i] = n[i - 16] + o + n[i - 7] + b | 0;
    }
    let [c, s, f, g, d, x, l, u] = r;
    for (let i = 0; i < 64; i++) {
      const o = u + (h(d, 6) ^ h(d, 11) ^ h(d, 25)) + (d & x ^ ~d & l) + q[i] + n[i] | 0, b = (h(c, 2) ^ h(c, 13) ^ h(c, 22)) + (c & s ^ c & f ^ s & f) | 0;
      u = l, l = x, x = d, d = g + o | 0, g = f, f = s, s = c, c = o + b | 0;
    }
    [c, s, f, g, d, x, l, u].forEach((i, o) => {
      r[o] = r[o] + i | 0;
    });
  }
  return M(r);
}
const N = { sha1: R, sha256: j };
function ce(e) {
  const t = N[String(e).toLowerCase()];
  if (!t) throw new Error(`The browser renderer has no ${e} hash.`);
  const n = [], r = {
    update(a) {
      return n.push(G(a)), r;
    },
    digest(a = "hex") {
      if (a !== "hex") throw new Error("The browser renderer only gives hashes in hex.");
      const c = new Uint8Array(n.reduce((f, g) => f + g.length, 0));
      let s = 0;
      for (const f of n)
        c.set(f, s), s += f.length;
      return t(c);
    }
  };
  return r;
}
const ie = () => globalThis.crypto.randomUUID(), p = /["&'<>$\x80-\uFFFF]/g, O = /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [39, "&apos;"],
  [60, "&lt;"],
  [62, "&gt;"]
]), _ = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  String.prototype.codePointAt != null ? (e, t) => e.codePointAt(t) : (
    // http://mathiasbynens.be/notes/javascript-encoding#surrogate-formulae
    (e, t) => (e.charCodeAt(t) & 64512) === 55296 ? (e.charCodeAt(t) - 55296) * 1024 + e.charCodeAt(t + 1) - 56320 + 65536 : e.charCodeAt(t)
  )
);
function C(e) {
  let t = "", n = 0, r;
  for (; (r = p.exec(e)) !== null; ) {
    const a = r.index, c = e.charCodeAt(a), s = O.get(c);
    s !== void 0 ? (t += e.substring(n, a) + s, n = a + 1) : (t += `${e.substring(n, a)}&#x${_(e, a).toString(16)};`, n = p.lastIndex += +((c & 64512) === 55296));
  }
  return t + e.substr(n);
}
function y(e, t) {
  return function(r) {
    let a, c = 0, s = "";
    for (; a = e.exec(r); )
      c !== a.index && (s += r.substring(c, a.index)), s += t.get(a[0].charCodeAt(0)), c = a.index + 1;
    return s + r.substring(c);
  };
}
const B = y(/["&\u00A0]/g, /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [160, "&nbsp;"]
])), X = y(/[&<>\u00A0]/g, /* @__PURE__ */ new Map([
  [38, "&amp;"],
  [60, "&lt;"],
  [62, "&gt;"],
  [160, "&nbsp;"]
])), Y = new Map([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "textPath"
].map((e) => [e.toLowerCase(), e])), H = new Map([
  "definitionURL",
  "attributeName",
  "attributeType",
  "baseFrequency",
  "baseProfile",
  "calcMode",
  "clipPathUnits",
  "diffuseConstant",
  "edgeMode",
  "filterUnits",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "kernelMatrix",
  "kernelUnitLength",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "limitingConeAngle",
  "markerHeight",
  "markerUnits",
  "markerWidth",
  "maskContentUnits",
  "maskUnits",
  "numOctaves",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "refX",
  "refY",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "specularConstant",
  "specularExponent",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stitchTiles",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textLength",
  "viewBox",
  "viewTarget",
  "xChannelSelector",
  "yChannelSelector",
  "zoomAndPan"
].map((e) => [e.toLowerCase(), e])), V = /* @__PURE__ */ new Set([
  "style",
  "script",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "noscript"
]);
function z(e) {
  return e.replace(/"/g, "&quot;");
}
function K(e, t) {
  var n;
  if (!e)
    return;
  const r = ((n = t.encodeEntities) !== null && n !== void 0 ? n : t.decodeEntities) === !1 ? z : t.xmlMode || t.encodeEntities !== "utf8" ? C : B;
  return Object.keys(e).map((a) => {
    var c, s;
    const f = (c = e[a]) !== null && c !== void 0 ? c : "";
    return t.xmlMode === "foreign" && (a = (s = H.get(a)) !== null && s !== void 0 ? s : a), !t.emptyAttrs && !t.xmlMode && f === "" ? a : `${a}="${r(f)}"`;
  }).join(" ");
}
const w = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
function T(e, t = {}) {
  const n = "length" in e ? e : [e];
  let r = "";
  for (let a = 0; a < n.length; a++)
    r += Q(n[a], t);
  return r;
}
function Q(e, t) {
  switch (e.type) {
    case P:
      return T(e.children, t);
    case F:
    case $:
      return ee(e);
    case I:
      return ae(e);
    case k:
      return ne(e);
    case L:
    case E:
    case D:
      return J(e, t);
    case U:
      return te(e, t);
  }
}
const W = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignObject",
  "desc",
  "title"
]), Z = /* @__PURE__ */ new Set(["svg", "math"]);
function J(e, t) {
  var n;
  t.xmlMode === "foreign" && (e.name = (n = Y.get(e.name)) !== null && n !== void 0 ? n : e.name, e.parent && W.has(e.parent.name) && (t = { ...t, xmlMode: !1 })), !t.xmlMode && Z.has(e.name) && (t = { ...t, xmlMode: "foreign" });
  let r = `<${e.name}`;
  const a = K(e.attribs, t);
  return a && (r += ` ${a}`), e.children.length === 0 && (t.xmlMode ? (
    // In XML mode or foreign mode, and user hasn't explicitly turned off self-closing tags
    t.selfClosingTags !== !1
  ) : (
    // User explicitly asked for self-closing tags, even in HTML mode
    t.selfClosingTags && w.has(e.name)
  )) ? (t.xmlMode || (r += " "), r += "/>") : (r += ">", e.children.length > 0 && (r += T(e.children, t)), (t.xmlMode || !w.has(e.name)) && (r += `</${e.name}>`)), r;
}
function ee(e) {
  return `<${e.data}>`;
}
function te(e, t) {
  var n;
  let r = e.data || "";
  return ((n = t.encodeEntities) !== null && n !== void 0 ? n : t.decodeEntities) !== !1 && !(!t.xmlMode && e.parent && V.has(e.parent.name)) && (r = t.xmlMode || t.encodeEntities !== "utf8" ? C(r) : X(r)), r;
}
function ne(e) {
  return `<![CDATA[${e.children[0].data}]]>`;
}
function ae(e) {
  return `<!--${e.data}-->`;
}
export {
  ie as a,
  ce as c,
  T as r
};
