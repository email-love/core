import { i as oe, E as Le, D as Nt } from "./chunks/index-Bj5LntFb.js";
import { r as ot, a as Yt } from "./chunks/index-DvzNaUh1.js";
const Lt = /\n/g;
function Jt(e) {
  const t = [...e.matchAll(Lt)].map((n) => n.index || 0);
  t.unshift(-1);
  let A = 1;
  return (n) => {
    for (; A > 1 && n < t[A - 1]; )
      A--;
    for (; A < t.length && n > t[A]; )
      A++;
    return { line: A, column: n - t[A - 1] };
  };
}
function Rt(e, t) {
  return {
    name: e.name,
    discard: e.discard,
    push: e.push,
    pop: e.pop,
    regex: Ot(e, t),
    replacer: Ut(e) ? Mt(e.regex, e.replace) : void 0
  };
}
function Zt(e) {
  return Object.prototype.hasOwnProperty.call(e, "str");
}
function Ht(e) {
  return Object.prototype.hasOwnProperty.call(e, "regex");
}
function Ut(e) {
  return Object.prototype.hasOwnProperty.call(e, "replace");
}
function Mt(e, t) {
  const A = Vt(e);
  return (n) => n.replace(A, t);
}
function Ot(e, t) {
  if (e.name.length === 0)
    throw new Error(`Rule #${t} has empty name, which is not allowed.`);
  if (Ht(e))
    return vt(e.regex);
  if (Zt(e)) {
    if (e.str.length === 0)
      throw new Error(`Rule #${t} ("${e.name}") has empty "str" property, which is not allowed.`);
    return new RegExp(Je(e.str), "y");
  }
  return new RegExp(Je(e.name), "y");
}
function Je(e) {
  return e.replace(/[-[\]{}()*+!<=:?./\\^$|#\s,]/g, "\\$&");
}
function vt(e) {
  if (e.global)
    throw new Error(`Regular expression /${e.source}/${e.flags} contains the global flag, which is not allowed.`);
  return e.sticky ? e : new RegExp(e.source, e.flags + "y");
}
function Vt(e) {
  return e.sticky ? new RegExp(e.source, e.flags.replace("y", "")) : e;
}
function ct(e, t = "", A = {}) {
  const n = typeof t != "string" ? t : A, i = typeof t == "string" ? t : "", s = e.map(Rt), r = !!n.lineNumbers;
  return function(a, o = 0) {
    const l = r ? Jt(a) : void 0;
    let h = { line: 0, column: 0 }, u = o;
    const p = [];
    e: for (; u < a.length; ) {
      let B = !1;
      for (const m of s) {
        m.regex.lastIndex = u;
        const D = m.regex.exec(a);
        if (D && D[0].length > 0) {
          if (m.discard || (l && (h = l(u)), p.push({
            state: i,
            name: m.name,
            text: m.replacer ? m.replacer(D[0]) : D[0],
            offset: u,
            len: D[0].length,
            line: h.line,
            column: h.column
          })), u = m.regex.lastIndex, B = !0, m.push) {
            const j = m.push(a, u);
            p.push(...j.tokens), u = j.offset;
          }
          if (m.pop)
            break e;
          break;
        }
      }
      if (!B)
        break;
    }
    return {
      tokens: p,
      offset: u,
      complete: a.length <= u
    };
  };
}
function be(e, t) {
  return e.matched ? {
    matched: !0,
    position: e.position,
    value: t(e.value, e.position)
  } : e;
}
function v(e, t) {
  return e.matched ? t(e) : e;
}
function x(e, t, A) {
  return (n, i) => v(e(n, i), (s) => be(t(n, s.position), (r, a) => A(s.value, r, n, i, a)));
}
function q(e, t, A, n) {
  return (i, s) => v(e(i, s), (r) => v(t(i, r.position), (a) => be(A(i, a.position), (o, l) => n(r.value, a.value, o, i, s, l))));
}
function Tt(e) {
  return (t, A) => v(e(t, A), (n) => ({
    matched: !0,
    position: A,
    value: n.value
  }));
}
function Xt(...e) {
  return (t, A) => {
    const n = [];
    let i = A;
    for (const s of e) {
      const r = s(t, i);
      if (r.matched)
        n.push(r.value), i = r.position;
      else
        return { matched: !1 };
    }
    return {
      matched: !0,
      position: i,
      value: n
    };
  };
}
function jt(e, t) {
  return (A, n) => v(e(A, n), (i) => t(i.value, A, n, i.position)(A, i.position));
}
function Pt(e, t) {
  return (A, n) => {
    let i = !0, s = e, r = n;
    do {
      const a = t(s, A, r)(A, r);
      a.matched ? (s = a.value, r = a.position) : i = !1;
    } while (i);
    return {
      matched: !0,
      position: r,
      value: s
    };
  };
}
function F(e, t) {
  return (A, n) => {
    const i = e(A, n);
    return i.matched ? i : t(A, n);
  };
}
function ge(e) {
  return (t, A) => {
    throw new Error(e instanceof Function ? e(t, A) : e);
  };
}
function _(...e) {
  return (t, A) => {
    for (const n of e) {
      const i = n(t, A);
      if (i.matched)
        return i;
    }
    return { matched: !1 };
  };
}
function w(e, t) {
  return (A, n) => be(e(A, n), (i, s) => t(i, A, n, s));
}
function qt(e) {
  return w(e, (t) => t.flatMap((A) => A));
}
function _t(...e) {
  return qt(Xt(...e));
}
function zt(e, t) {
  return x(e, t, (A) => A);
}
function $t(e, t, A) {
  return Pt(e, (n) => w(t, (i, s, r, a) => A(n, i, s, r, a)));
}
function lt(e, t, A) {
  return jt(e, (n) => $t(n, x(t, A, (i, s) => [i, s]), (i, [s, r]) => s(i, r)));
}
function eA(e, t) {
  return (A, n) => {
    const i = [];
    let s = !0;
    do {
      const r = e(A, n);
      r.matched && t(r.value, i.length + 1, A, n, r.position) ? (i.push(r.value), n = r.position) : s = !1;
    } while (s);
    return {
      matched: !0,
      position: n,
      value: i
    };
  };
}
function ye(e) {
  return eA(e, () => !0);
}
function tA(e) {
  return x(e, ye(e), (t, A) => [t, ...A]);
}
function ke(e, t, A) {
  return q(e, t, A, (n, i) => i);
}
function AA(e) {
  return (t, A) => e(t, A).matched ? { matched: !1 } : {
    matched: !0,
    position: A,
    value: !0
  };
}
function re(e, t) {
  return (A, n) => {
    const i = e(A, n);
    return i.matched ? i : {
      matched: !0,
      position: n,
      value: t
    };
  };
}
function xe(e) {
  return function(t, A) {
    return e()(t, A);
  };
}
function Re(e, t) {
  return x(e, t, (A, n) => n);
}
function G(e, t) {
  return (A, n) => {
    let i = n, s;
    return n < A.tokens.length && (s = e(A.tokens[n], A, n), s !== void 0 && i++), s === void 0 ? { matched: !1 } : {
      matched: !0,
      position: i,
      value: s
    };
  };
}
function nA(e, t) {
  return (A, n) => v(e(A, n), (i) => t(i.value, A, n, i.position) ? i : { matched: !1 });
}
const iA = "(?:[ \\t\\r\\n\\f]*)", ht = "(?:\\n|\\r\\n|\\r|\\f)", ce = "[^\\x00-\\x7F]", z = "(?:\\\\[0-9a-f]{1,6}(?:\\r\\n|[ \\n\\r\\t\\f])?)", $ = "(?:\\\\[^\\n\\r\\f0-9a-f])", sA = `(?:[_a-z]|${ce}|${z}|${$})`, gt = `(?:[_a-z0-9-]|${ce}|${z}|${$})`, rA = `(?:${gt}+)`, aA = `(?:[-]?${sA}${gt}*)`, oA = `'([^\\n\\r\\f\\\\']|\\\\${ht}|${ce}|${z}|${$})*'`, cA = `"([^\\n\\r\\f\\\\"]|\\\\${ht}|${ce}|${z}|${$})*"`, lA = ct([
  { name: "ws", regex: new RegExp(iA) },
  { name: "hash", regex: new RegExp(`#${rA}`, "i") },
  { name: "ident", regex: new RegExp(aA, "i") },
  { name: "str1", regex: new RegExp(oA, "i") },
  { name: "str2", regex: new RegExp(cA, "i") },
  { name: "*" },
  { name: "." },
  { name: "," },
  { name: "[" },
  { name: "]" },
  { name: "=" },
  { name: ">" },
  { name: "|" },
  { name: "+" },
  { name: "~" },
  { name: "^" },
  { name: "$" },
  { name: ":" },
  { name: "(" },
  { name: ")" }
]), hA = ct([
  { name: "unicode", regex: new RegExp(z, "i") },
  { name: "escape", regex: new RegExp($, "i") },
  { name: "any", regex: new RegExp("[\\s\\S]", "i") }
]);
function ut([e, t, A], [n, i, s]) {
  return [e + n, t + i, A + s];
}
function gA(e) {
  return e.reduce(ut, [0, 0, 0]);
}
function uA([e, t, A], [n, i, s]) {
  return e > n || e === n && (t > i || t === i && A >= s) ? [e, t, A] : [n, i, s];
}
function dt(e) {
  return e.reduce(uA, [0, 0, 0]);
}
const dA = G((e) => e.name === "unicode" ? String.fromCodePoint(parseInt(e.text.slice(1), 16)) : void 0), fA = G((e) => e.name === "escape" ? e.text.slice(1) : void 0), mA = G((e) => e.name === "any" ? e.text : void 0), pA = w(ye(_(dA, fA, mA)), (e) => e.join(""));
function Qe(e) {
  const t = hA(e);
  return pA({ tokens: t.tokens, options: void 0 }, 0).value;
}
function d(e) {
  return G((t) => t.name === e ? !0 : void 0);
}
const De = G((e) => e.name === "ws" ? null : void 0), fe = re(De, null);
function R(e) {
  return ke(fe, e, fe);
}
const Z = G((e) => e.name === "ident" ? Qe(e.text) : void 0), IA = G((e) => e.name === "hash" ? Qe(e.text.slice(1)) : void 0), BA = G((e) => e.name.startsWith("str") ? Qe(e.text.slice(1, -1)) : void 0), ft = zt(re(Z, ""), d("|")), Ee = F(x(ft, Z, (e, t) => ({ name: t, namespace: e })), w(Z, (e) => ({ name: e, namespace: null }))), CA = F(x(ft, d("*"), (e) => ({ type: "universal", namespace: e, specificity: [0, 0, 0] })), w(d("*"), () => ({ type: "universal", namespace: null, specificity: [0, 0, 0] }))), wA = w(Ee, ({ name: e, namespace: t }) => ({
  type: "tag",
  name: e,
  namespace: t,
  specificity: [0, 0, 1]
})), bA = x(d("."), Z, (e, t) => ({
  type: "class",
  name: t,
  specificity: [0, 1, 0]
})), yA = w(IA, (e) => ({
  type: "id",
  name: e,
  specificity: [1, 0, 0]
})), Ze = G((e) => {
  if (e.name === "ident") {
    if (e.text === "i" || e.text === "I")
      return "i";
    if (e.text === "s" || e.text === "S")
      return "s";
  }
}), kA = F(x(BA, re(Re(fe, Ze), null), (e, t) => ({ value: e, modifier: t })), x(Z, re(Re(De, Ze), null), (e, t) => ({ value: e, modifier: t }))), xA = _(w(d("="), () => "="), x(d("~"), d("="), () => "~="), x(d("|"), d("="), () => "|="), x(d("^"), d("="), () => "^="), x(d("$"), d("="), () => "$="), x(d("*"), d("="), () => "*=")), QA = q(d("["), R(Ee), d("]"), (e, { name: t, namespace: A }) => ({
  type: "attrPresence",
  name: t,
  namespace: A,
  specificity: [0, 1, 0]
})), DA = ke(d("["), q(R(Ee), xA, R(kA), ({ name: e, namespace: t }, A, { value: n, modifier: i }) => ({
  type: "attrValue",
  name: e,
  namespace: t,
  matcher: A,
  value: n,
  modifier: i,
  specificity: [0, 1, 0]
})), d("]")), EA = q(d(":"), Z, AA(Tt(d("("))), (e, t) => ({
  type: "pc",
  name: t,
  specificity: [0, 1, 0]
}));
function SA(e) {
  return nA(Z, (t) => t.toLowerCase() === e.toLowerCase());
}
function Se(e, t, A) {
  return q(ke(d(":"), SA(e), F(d("("), ge(`Expected opening parenthesis in :${e}()`))), F(R(t), ge(`Expected ${A} in :${e}()`)), F(d(")"), ge(`Expected closing parenthesis in :${e}()`)), (n, i) => ({ name: n, content: i }));
}
const WA = w(Se("is", xe(() => We), "selector list"), (e) => ({
  type: "fpc:is",
  name: e.name,
  list: e.content.list,
  specificity: dt(e.content.list.map((t) => t.specificity))
})), FA = w(Se("where", xe(() => We), "selector list"), (e) => ({
  type: "fpc:where",
  name: e.name,
  list: e.content.list,
  specificity: [0, 0, 0]
})), KA = w(Se("not", xe(() => We), "selector list"), (e) => ({
  type: "fpc:not",
  name: e.name,
  list: e.content.list,
  specificity: dt(e.content.list.map((t) => t.specificity))
})), GA = _(WA, FA, KA), NA = F(QA, DA), YA = F(CA, wA), He = _(yA, bA, NA, GA, EA), Ue = w(F(_t(YA, ye(He)), tA(He)), (e) => ({
  type: "compound",
  list: e,
  specificity: gA(e.map((t) => t.specificity))
})), LA = _(w(d(">"), () => ">"), w(d("+"), () => "+"), w(d("~"), () => "~"), x(d("|"), d("|"), () => "||")), JA = F(R(LA), w(De, () => " ")), me = lt(Ue, w(JA, (e) => (t, A) => ({
  type: "compound",
  list: [...A.list, { type: "combinator", combinator: e, left: t, specificity: t.specificity }],
  specificity: ut(t.specificity, A.specificity)
})), Ue), We = lt(w(me, (e) => ({ type: "list", list: [e] })), w(R(d(",")), () => (e, t) => ({ type: "list", list: [...e.list, t] })), me);
function RA(e, t) {
  if (!(typeof t == "string" || t instanceof String))
    throw new Error("Expected a selector string. Actual input is not a string!");
  const A = lA(t);
  if (!A.complete)
    throw new Error(`The input "${t}" was only partially tokenized, stopped at offset ${A.offset}!
` + Me(t, A.offset));
  const n = R(e)({ tokens: A.tokens, options: void 0 }, 0);
  if (!n.matched)
    throw new Error(`No match for "${t}" input!`);
  if (n.position < A.tokens.length) {
    const i = A.tokens[n.position];
    throw new Error(`The input "${t}" was only partially parsed, stopped at offset ${i.offset}!
` + Me(t, i.offset, i.len));
  }
  return n.value;
}
function Me(e, t, A = 1) {
  return `${e.replace(/(\t)|(\r)|(\n)/g, (n, i, s) => i ? "␉" : s ? "␍" : "␊")}
${"".padEnd(t)}${"^".repeat(A)}`;
}
function ZA(e) {
  return RA(me, e);
}
function Q(e) {
  if (!e.type)
    throw new Error("This is not an AST node.");
  switch (e.type) {
    case "universal":
      return te(e.namespace) + "*";
    case "tag":
      return te(e.namespace) + N(e.name);
    case "class":
      return "." + N(e.name);
    case "id":
      return "#" + N(e.name);
    case "attrPresence":
      return `[${te(e.namespace)}${N(e.name)}]`;
    case "attrValue":
      return `[${te(e.namespace)}${N(e.name)}${e.matcher}"${HA(e.value)}"${e.modifier ? e.modifier : ""}]`;
    case "pc":
      return ":" + N(e.name);
    case "fpc:is":
    case "fpc:where":
    case "fpc:not":
      return `:${N(e.name)}(${e.list.map(Q).join(",")})`;
    case "combinator":
      return Q(e.left) + e.combinator;
    case "compound":
      return e.list.reduce((t, A) => A.type === "combinator" ? Q(A) + t : t + Q(A), "");
    case "list":
      return e.list.map(Q).join(",");
  }
}
function te(e) {
  return e || e === "" ? N(e) + "|" : "";
}
function ie(e) {
  return `\\${e.codePointAt(0).toString(16)} `;
}
function N(e) {
  return e.replace(
    /(^[0-9])|(^-[0-9])|(^-$)|([-0-9a-zA-Z_]|[^\x00-\x7F])|(\x00)|([\x01-\x1f]|\x7f)|([\s\S])/g,
    (t, A, n, i, s, r, a, o) => A ? ie(A) : n ? "-" + ie(n.slice(1)) : i ? "\\-" : s || (r ? "�" : a ? ie(a) : "\\" + o)
  );
}
function HA(e) {
  return e.replace(
    /(")|(\\)|(\x00)|([\x01-\x1f]|\x7f)/g,
    (t, A, n, i, s) => A ? '\\"' : n ? "\\\\" : i ? "�" : ie(s)
  );
}
function UA(e, t = { mode: "html" }) {
  const n = (t.mode ?? "html") === "html", i = t.allowUnspecifiedCaseSensitivityForAttributes ?? !1, s = t.attributesWithNormalizedValues, r = s?.length ? new Set(s.map((o) => o.toLowerCase())) : null;
  function a(o) {
    if (!o.type)
      throw new Error("This is not an AST node.");
    switch (o.type) {
      case "universal": {
        n && o.namespace !== null && (o.namespace = o.namespace.toLowerCase());
        break;
      }
      case "tag": {
        n && (o.name = o.name.toLowerCase()), n && o.namespace !== null && (o.namespace = o.namespace.toLowerCase());
        break;
      }
      case "attrPresence": {
        n && (o.name = o.name.toLowerCase()), n && o.namespace !== null && (o.namespace = o.namespace.toLowerCase());
        break;
      }
      case "attrValue": {
        n && (o.name = o.name.toLowerCase()), n && o.namespace !== null && (o.namespace = o.namespace.toLowerCase());
        const l = o.modifier === "i" || o.modifier === null && !!r && r.has(o.name.toLowerCase());
        l && (o.value = o.value.toLowerCase()), !i && o.modifier === null && (o.modifier = l ? "i" : "s");
        break;
      }
      case "pc": {
        o.name = o.name.toLowerCase();
        break;
      }
      case "fpc:is":
      case "fpc:where":
      case "fpc:not": {
        o.name = o.name.toLowerCase(), o.list.forEach(a), o.list.sort((l, h) => Q(l) < Q(h) ? -1 : 1);
        break;
      }
      case "compound": {
        o.list.forEach(a), o.list.sort((l, h) => MA(Oe(l), Oe(h)));
        break;
      }
      case "combinator": {
        a(o.left);
        break;
      }
      case "list": {
        o.list.forEach(a), o.list.sort((l, h) => Q(l) < Q(h) ? -1 : 1);
        break;
      }
    }
  }
  return a(e), e;
}
function Oe(e) {
  switch (e.type) {
    case "universal":
      return [1];
    case "tag":
      return [1];
    case "id":
      return [2];
    case "class":
      return [3, e.name];
    case "attrPresence":
      return [4, Q(e)];
    case "attrValue":
      return [5, Q(e)];
    case "pc":
      return [6, e.name];
    case "fpc:is":
    case "fpc:where":
    case "fpc:not":
      return [7, Q(e)];
    case "combinator":
      return [15, Q(e)];
  }
}
function MA(e, t) {
  if (e[0] !== t[0])
    return e[0] < t[0] ? -1 : 1;
  const A = e[1], n = t[1];
  return A === n ? 0 : A === void 0 ? -1 : n === void 0 ? 1 : A < n ? -1 : 1;
}
function mt(e, t) {
  return e[0] !== t[0] ? e[0] < t[0] ? -1 : 1 : e[1] !== t[1] ? e[1] < t[1] ? -1 : 1 : e[2] < t[2] ? -1 : e[2] > t[2] ? 1 : 0;
}
class ve {
  branches;
  constructor(t, A = {}) {
    this.branches = H(OA(t, A));
  }
  build(t) {
    return t(this.branches);
  }
}
function OA(e, t) {
  const A = e.length, n = new Array(A);
  for (let i = 0; i < A; i++) {
    const [s, r] = e[i], a = ZA(s);
    pt(a), UA(a, {
      mode: "html",
      attributesWithNormalizedValues: t.attributesWithNormalizedValues ?? [],
      allowUnspecifiedCaseSensitivityForAttributes: !1
    }), n[i] = {
      ast: a,
      terminal: {
        type: "terminal",
        valueContainer: { index: i, value: r, specificity: a.specificity }
      }
    };
  }
  return n;
}
function pt(e) {
  const t = [];
  e.list.forEach((A) => {
    switch (A.type) {
      case "class":
        t.push({
          matcher: "~=",
          modifier: null,
          name: "class",
          namespace: null,
          specificity: A.specificity,
          type: "attrValue",
          value: A.name
        });
        break;
      case "id":
        t.push({
          matcher: "=",
          modifier: null,
          name: "id",
          namespace: null,
          specificity: [0, 1, 0],
          type: "attrValue",
          value: A.name
        });
        break;
      case "combinator":
        pt(A.left), t.push(A);
        break;
      case "universal":
        break;
      default:
        t.push(A);
        break;
    }
  }), e.list = t;
}
function H(e) {
  const t = [];
  for (; e.length; ) {
    const A = Bt(e, (r) => !0, It), { matches: n, nonMatches: i, empty: s } = VA(e, A);
    e = i, n.length && t.push(TA(A, n)), s.length && t.push(...vA(s));
  }
  return t;
}
function vA(e) {
  const t = [];
  for (const A of e) {
    const n = A.terminal;
    if (n.type === "terminal")
      t.push(n);
    else {
      const { matches: i, rest: s } = Ct(n.cont, (r) => r.type === "terminal");
      i.forEach((r) => t.push(r)), s.length && (n.cont = s, t.push(n));
    }
  }
  return t;
}
function VA(e, t) {
  const A = [], n = [], i = [];
  for (const s of e) {
    const r = s.ast.list;
    r.length ? (r.some((o) => It(o) === t) ? A : n).push(s) : i.push(s);
  }
  return { matches: A, nonMatches: n, empty: i };
}
function It(e) {
  switch (e.type) {
    case "attrPresence":
      return `attrPresence ${e.name}`;
    case "attrValue":
      return `attrValue ${e.name}`;
    case "pc":
      return `pc ${e.name}`;
    case "combinator":
      return `combinator ${e.combinator}`;
    default:
      return e.type;
  }
}
function TA(e, t) {
  if (e === "tag")
    return XA(t);
  if (e.startsWith("attrValue "))
    return PA(e.substring(10), t);
  if (e.startsWith("attrPresence "))
    return jA(e.substring(13), t);
  if (e.startsWith("pc "))
    return _A(e.substring(3), t);
  if (e === "combinator >")
    return Ve(">", t);
  if (e === "combinator +")
    return Ve("+", t);
  throw new Error(`Unsupported selector kind: ${e}`);
}
function XA(e) {
  const t = Fe(e, (n) => n.type === "tag", (n) => n.name);
  return {
    type: "tagName",
    variants: Object.entries(t).map(([n, i]) => ({
      type: "variant",
      value: n,
      cont: H(i.items)
    }))
  };
}
function jA(e, t) {
  for (const A of t)
    Ke(A, (n) => n.type === "attrPresence" && n.name === e);
  return {
    type: "attrPresence",
    name: e,
    cont: H(t)
  };
}
function PA(e, t) {
  const A = Fe(t, (i) => i.type === "attrValue" && i.name === e, (i) => `${i.matcher} ${i.modifier || ""} ${i.value}`), n = [];
  for (const i of Object.values(A)) {
    const s = i.oneSimpleSelector;
    n.push({
      type: "matcher",
      matcher: s.matcher,
      modifier: s.modifier,
      value: s.value,
      predicate: qA(s),
      cont: H(i.items)
    });
  }
  return {
    type: "attrValue",
    name: e,
    matchers: n
  };
}
function qA(e) {
  if (e.modifier === "i") {
    const t = e.value.toLowerCase();
    switch (e.matcher) {
      case "=":
        return (A) => t === A.toLowerCase();
      case "~=":
        return (A) => A.toLowerCase().split(/[ \t]+/).includes(t);
      case "^=":
        return (A) => A.toLowerCase().startsWith(t);
      case "$=":
        return (A) => A.toLowerCase().endsWith(t);
      case "*=":
        return (A) => A.toLowerCase().includes(t);
      case "|=":
        return (A) => {
          const n = A.toLowerCase();
          return t === n || n.startsWith(t) && n[t.length] === "-";
        };
    }
  } else {
    const t = e.value;
    switch (e.matcher) {
      case "=":
        return (A) => t === A;
      case "~=":
        return (A) => A.split(/[ \t]+/).includes(t);
      case "^=":
        return (A) => A.startsWith(t);
      case "$=":
        return (A) => A.endsWith(t);
      case "*=":
        return (A) => A.includes(t);
      case "|=":
        return (A) => t === A || A.startsWith(t) && A[t.length] === "-";
    }
  }
}
function _A(e, t) {
  if (e !== "empty" && e !== "only-child" && e !== "first-child" && e !== "last-child" && e !== "any-link")
    throw new Error(`Unsupported pseudo-class: :${e}`);
  for (const A of t)
    Ke(A, (n) => n.type === "pc" && n.name === e);
  return {
    type: "pseudoClass",
    name: e,
    cont: H(t)
  };
}
function Ve(e, t) {
  const A = Fe(t, (i) => i.type === "combinator" && i.combinator === e, (i) => Q(i.left)), n = [];
  for (const i of Object.values(A)) {
    const s = H(i.items), r = i.oneSimpleSelector.left;
    n.push({
      ast: r,
      terminal: { type: "popElement", cont: s }
    });
  }
  return {
    type: "pushElement",
    combinator: e,
    cont: H(n)
  };
}
function Fe(e, t, A) {
  const n = {};
  for (; e.length; ) {
    const i = Bt(e, t, A), s = (h) => t(h) && A(h) === i, r = (h) => h.ast.list.some(s), { matches: a, rest: o } = Ct(e, r);
    let l = null;
    for (const h of a) {
      const u = Ke(h, s);
      l || (l = u);
    }
    if (l == null)
      throw new Error("No simple selector is found.");
    n[i] = { oneSimpleSelector: l, items: a }, e = o;
  }
  return n;
}
function Ke(e, t) {
  const A = e.ast.list, n = new Array(A.length);
  let i = -1;
  for (let r = A.length; r-- > 0; )
    t(A[r]) && (n[r] = !0, i = r);
  if (i == -1)
    throw new Error("Couldn't find the required simple selector.");
  const s = A[i];
  return e.ast.list = A.filter((r, a) => !n[a]), s;
}
function Bt(e, t, A) {
  const n = {};
  for (const r of e) {
    const a = {};
    for (const o of r.ast.list.filter(t))
      a[A(o)] = !0;
    for (const o of Object.keys(a))
      n[o] ? n[o]++ : n[o] = 1;
  }
  let i = "", s = 0;
  for (const r of Object.entries(n))
    r[1] > s && (i = r[0], s = r[1]);
  return i;
}
function Ct(e, t) {
  const A = [], n = [];
  for (const i of e)
    t(i) ? A.push(i) : n.push(i);
  return { matches: A, rest: n };
}
class zA {
  f;
  constructor(t) {
    this.f = t;
  }
  pickAll(t) {
    return this.f(t);
  }
  pick1(t, A = !1) {
    const n = this.f(t), i = n.length;
    if (i === 0)
      return null;
    if (i === 1)
      return n[0].value;
    const s = A ? $A : en;
    let r = n[0];
    for (let a = 1; a < i; a++) {
      const o = n[a];
      s(r, o) && (r = o);
    }
    return r.value;
  }
}
function $A(e, t) {
  const A = mt(t.specificity, e.specificity);
  return A > 0 || A === 0 && t.index < e.index;
}
function en(e, t) {
  const A = mt(t.specificity, e.specificity);
  return A > 0 || A === 0 && t.index > e.index;
}
function Te(e) {
  return new zA(U(e));
}
function U(e) {
  const t = e.map(tn);
  return (A, ...n) => t.flatMap((i) => i(A, ...n));
}
function tn(e) {
  switch (e.type) {
    case "terminal": {
      const t = [e.valueContainer];
      return () => t;
    }
    case "tagName":
      return An(e);
    case "attrValue":
      return sn(e);
    case "attrPresence":
      return nn(e);
    case "pseudoClass":
      return rn(e);
    case "pushElement":
      return un(e);
    case "popElement":
      return fn(e);
  }
}
function An(e) {
  const t = {};
  for (const A of e.variants)
    t[A.value] = U(A.cont);
  return (A, ...n) => {
    const i = t[A.name];
    return i ? i(A, ...n) : [];
  };
}
function nn(e) {
  const t = e.name, A = U(e.cont);
  return (n, ...i) => Object.prototype.hasOwnProperty.call(n.attribs, t) ? A(n, ...i) : [];
}
function sn(e) {
  const t = [];
  for (const n of e.matchers) {
    const i = n.predicate, s = U(n.cont);
    t.push((r, a, ...o) => i(r) ? s(a, ...o) : []);
  }
  const A = e.name;
  return (n, ...i) => {
    const s = n.attribs[A];
    return s || s === "" ? t.flatMap((r) => r(s, n, ...i)) : [];
  };
}
function rn(e) {
  const t = U(e.cont), A = an[e.name];
  if (!A)
    throw new Error(`Unsupported pseudo-class: :${e.name}`);
  return (n, ...i) => A(n) ? t(n, ...i) : [];
}
const an = {
  empty: on,
  "only-child": cn,
  "first-child": ln,
  "last-child": hn,
  "any-link": gn
};
function on(e) {
  for (const t of e.children)
    if (oe(t) || t.type === Le.Text || t.type === Le.CDATA)
      return !1;
  return !0;
}
function cn(e) {
  return le(e) === null && Ge(e) === null;
}
function ln(e) {
  return le(e) === null;
}
function hn(e) {
  return Ge(e) === null;
}
function gn(e) {
  return (e.name === "a" || e.name === "area") && Object.prototype.hasOwnProperty.call(e.attribs, "href");
}
function un(e) {
  const t = U(e.cont), A = e.combinator === "+" ? le : dn;
  return (n, ...i) => {
    const s = A(n);
    return s === null ? [] : t(s, n, ...i);
  };
}
const le = (e) => {
  const t = e.prev;
  return t === null ? null : oe(t) ? t : le(t);
}, Ge = (e) => {
  const t = e.next;
  return t === null ? null : oe(t) ? t : Ge(t);
}, dn = (e) => {
  const t = e.parent;
  return t && oe(t) ? t : null;
};
function fn(e) {
  const t = U(e.cont);
  return (A, n, ...i) => t(n, ...i);
}
var ue;
const mn = /* @__PURE__ */ new Map([
  [0, 65533],
  // C1 Unicode control character reference replacements
  [128, 8364],
  [130, 8218],
  [131, 402],
  [132, 8222],
  [133, 8230],
  [134, 8224],
  [135, 8225],
  [136, 710],
  [137, 8240],
  [138, 352],
  [139, 8249],
  [140, 338],
  [142, 381],
  [145, 8216],
  [146, 8217],
  [147, 8220],
  [148, 8221],
  [149, 8226],
  [150, 8211],
  [151, 8212],
  [152, 732],
  [153, 8482],
  [154, 353],
  [155, 8250],
  [156, 339],
  [158, 382],
  [159, 376]
]), Xe = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, n/no-unsupported-features/es-builtins
  (ue = String.fromCodePoint) !== null && ue !== void 0 ? ue : (e) => {
    let t = "";
    return e > 65535 && (e -= 65536, t += String.fromCharCode(e >>> 10 & 1023 | 55296), e = 56320 | e & 1023), t += String.fromCharCode(e), t;
  }
);
function pn(e) {
  var t;
  return e >= 55296 && e <= 57343 || e > 1114111 ? 65533 : (t = mn.get(e)) !== null && t !== void 0 ? t : e;
}
function wt(e) {
  const t = (
    // eslint-disable-next-line n/no-unsupported-features/node-builtins
    typeof atob == "function" ? (
      // Browser (and Node >=16)
      // eslint-disable-next-line n/no-unsupported-features/node-builtins
      atob(e)
    ) : (
      // Older Node versions (<16)
      // eslint-disable-next-line n/no-unsupported-features/node-builtins
      typeof Buffer.from == "function" ? (
        // eslint-disable-next-line n/no-unsupported-features/node-builtins
        Buffer.from(e, "base64").toString("binary")
      ) : (
        // eslint-disable-next-line unicorn/no-new-buffer, n/no-deprecated-api
        new Buffer(e, "base64").toString("binary")
      )
    )
  ), A = t.length & -2, n = new Uint16Array(A / 2);
  for (let i = 0, s = 0; i < A; i += 2) {
    const r = t.charCodeAt(i), a = t.charCodeAt(i + 1);
    n[s++] = r | a << 8;
  }
  return n;
}
const In = /* @__PURE__ */ wt("QR08ALkAAgH6AYsDNQR2BO0EPgXZBQEGLAbdBxMISQrvCmQLfQurDKQNLw4fD4YPpA+6D/IPAAAAAAAAAAAAAAAAKhBMEY8TmxUWF2EYLBkxGuAa3RsJHDscWR8YIC8jSCSIJcMl6ie3Ku8rEC0CLjoupS7kLgAIRU1hYmNmZ2xtbm9wcnN0dVQAWgBeAGUAaQBzAHcAfgCBAIQAhwCSAJoAoACsALMAbABpAGcAO4DGAMZAUAA7gCYAJkBjAHUAdABlADuAwQDBQHIiZXZlAAJhAAFpeW0AcgByAGMAO4DCAMJAEGRyAADgNdgE3XIAYQB2AGUAO4DAAMBA8CFoYZFj4SFjcgBhZAAAoFMqAAFncIsAjgBvAG4ABGFmAADgNdg43fAlbHlGdW5jdGlvbgCgYSBpAG4AZwA7gMUAxUAAAWNzpACoAHIAAOA12Jzc6SFnbgCgVCJpAGwAZABlADuAwwDDQG0AbAA7gMQAxEAABGFjZWZvcnN1xQDYANoA7QDxAPYA+QD8AAABY3LJAM8AayNzbGFzaAAAoBYidgHTANUAAKDnKmUAZAAAoAYjeQARZIABY3J0AOAA5QDrAGEidXNlAACgNSLuI291bGxpcwCgLCFhAJJjcgAA4DXYBd1wAGYAAOA12Dnd5SF2ZdhiYwDyAOoAbSJwZXEAAKBOIgAHSE9hY2RlZmhpbG9yc3UXARoBHwE6AVIBVQFiAWQBZgGCAakB6QHtAfIBYwB5ACdkUABZADuAqQCpQIABY3B5ACUBKAE1AfUhdGUGYWmg0iJ0KGFsRGlmZmVyZW50aWFsRAAAoEUhbCJleXMAAKAtIQACYWVpb0EBRAFKAU0B8iFvbgxhZABpAGwAO4DHAMdAcgBjAAhhbiJpbnQAAKAwIm8AdAAKYQABZG5ZAV0BaSJsbGEAuGB0I2VyRG90ALdg8gA5AWkAp2NyImNsZQAAAkRNUFRwAXQBeQF9AW8AdAAAoJkiaSJudXMAAKCWIuwhdXMAoJUiaSJtZXMAAKCXIm8AAAFjc4cBlAFrKndpc2VDb250b3VySW50ZWdyYWwAAKAyImUjQ3VybHkAAAFEUZwBpAFvJXVibGVRdW90ZQAAoB0gdSJvdGUAAKAZIAACbG5wdbABtgHNAdgBbwBuAGWgNyIAoHQqgAFnaXQAvAHBAcUB8iJ1ZW50AKBhIm4AdAAAoC8i7yV1ckludGVncmFsAKAuIgABZnLRAdMBAKACIe8iZHVjdACgECJuLnRlckNsb2Nrd2lzZUNvbnRvdXJJbnRlZ3JhbAAAoDMi7yFzcwCgLypjAHIAAOA12J7ccABDoNMiYQBwAACgTSKABURKU1phY2VmaW9zAAsCEgIVAhgCGwIsAjQCOQI9AnMCfwNvoEUh9CJyYWhkAKARKWMAeQACZGMAeQAFZGMAeQAPZIABZ3JzACECJQIoAuchZXIAoCEgcgAAoKEhaAB2AACg5CoAAWF5MAIzAvIhb24OYRRkbAB0oAciYQCUY3IAAOA12AfdAAFhZkECawIAAWNtRQJnAvIjaXRpY2FsAAJBREdUUAJUAl8CYwJjInV0ZQC0YG8AdAFZAloC2WJiJGxlQWN1dGUA3WJyImF2ZQBgYGkibGRlANxi7yFuZACgxCJmJWVyZW50aWFsRAAAoEYhcAR9AgAAAAAAAIECjgIAABoDZgAA4DXYO91EoagAhQKJAm8AdAAAoNwgcSJ1YWwAAKBQIuIhbGUAA0NETFJVVpkCqAK1Au8C/wIRA28AbgB0AG8AdQByAEkAbgB0AGUAZwByAGEA7ADEAW8AdAKvAgAAAACwAqhgbiNBcnJvdwAAoNMhAAFlb7kC0AJmAHQAgAFBUlQAwQLGAs0CciJyb3cAAKDQIekkZ2h0QXJyb3cAoNQhZQDlACsCbgBnAAABTFLWAugC5SFmdAABQVLcAuECciJyb3cAAKD4J+kkZ2h0QXJyb3cAoPon6SRnaHRBcnJvdwCg+SdpImdodAAAAUFU9gL7AnIicm93AACg0iFlAGUAAKCoInAAQQIGAwAAAAALA3Iicm93AACg0SFvJHduQXJyb3cAAKDVIWUlcnRpY2FsQmFyAACgJSJuAAADQUJMUlRhJAM2AzoDWgNxA3oDciJyb3cAAKGTIUJVLAMwA2EAcgAAoBMpcCNBcnJvdwAAoPUhciJldmUAEWPlIWZ00gJDAwAASwMAAFIDaSVnaHRWZWN0b3IAAKBQKWUkZVZlY3RvcgAAoF4p5SJjdG9yQqC9IWEAcgAAoFYpaSJnaHQA1AFiAwAAaQNlJGVWZWN0b3IAAKBfKeUiY3RvckKgwSFhAHIAAKBXKWUAZQBBoKQiciJyb3cAAKCnIXIAcgBvAPcAtAIAAWN0gwOHA3IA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YwAAoN8i4SFycnCgtiEAoD0pgKIqImJjZG9zACsVMBU6FT4VQRVyImNhcAAAoEgqAAFhdTQVNxVwAACgRipwAACgSipvAHQAAKCNInIAAKBFKgDgKiIA/gACYWxydksVURVuFXMVcgByAG2gtyEAoDwpeQCAAWV2dwBYFWUVaRVxAHACXxUAAAAAYxVyAGUA4wAXFXUA4wAZFWUAZQAAoM4iZSJkZ2UAAKDPImUAbgA7gKQApEBlI2Fycm93AAABbHJ7FX8V5SFmdACgtiFpImdodAAAoLchZQDkAG0VAAFjaYsVkRVvAG4AaQBuAPQAkwFuAHQAAKAxImwiY3R5AACgLSOACUFIYWJjZGVmaGlqbG9yc3R1d3oAuBW7Fb8V1RXgFegV+RUKFhUWHxZUFlcWZRbFFtsW7xb7FgUXChdyAPIAtAJhAHIAAKBlKQACZ2xyc8YVyhXOFdAV5yFlcgCgICDlIXRoAKA4IfIA9QxoAHagECAAoKMiawHZFd4VYSJyb3cAAKAPKWEA4wBfAgABYXnkFecV8iFvbg9hNGQAoUYhYW/tFfQVAAFnciEC8RVyAACgyiF0InNlcQAAoHcqgAFnbG0A/xUCFgUWO4CwALBAdABhALRjcCJ0eXYAAKCxKQABaXIOFhIW8yFodACgfykA4DXYId1hAHIAAAFschsWHRYAoMMhAKDCIYACYWVnc3YAKBauAjYWOhY+Fm0AAKHEIm9zLhY0Fm4AZABzoMQi9SFpdACgZiZhIm1tYQDdY2kAbgAAoPIiAKH3AGlvQxZRFmQAZQAAgfcAO29KFksW90BuI3RpbWVzAACgxyJuAPgAUBZjAHkAUmRjAG8CXhYAAAAAYhZyAG4AAKAeI28AcAAAoA0jgAJscHR1dwBuFnEWdRaSFp4W7CFhciRgZgAA4DXYVd0AotkCZW1wc30WhBaJFo0WcQBkoFAibwB0AACgUSJpIm51cwAAoDgi7CF1cwCgFCLxInVhcmUAoKEiYgBsAGUAYgBhAHIAdwBlAGQAZwDlANcAbgCAAWFkaAClFqoWtBZyAHIAbwD3APUMbwB3AG4AYQByAHIAbwB3APMA8xVhI3Jwb29uAAABbHK8FsAWZQBmAPQAHBZpAGcAaAD0AB4WYgHJFs8WawBhAHIAbwD3AJILbwLUFgAAAADYFnIAbgAAoB8jbwBwAACgDCOAAWNvdADhFukW7BYAAXJ55RboFgDgNdi53FVkbAAAoPYp8iFvaxFhAAFkcvMW9xZvAHQAAKDxImkA5qC/JVsSAAFhaP8WAhdyAPIANQNhAPIA1wvhIm5nbGUAoKYpAAFjaQ4XEBd5AF9k5yJyYXJyAKD/JwAJRGFjZGVmZ2xtbm9wcXJzdHV4MRc4F0YXWxcyBF4XaRd5F40XrBe0F78X2RcVGCEYLRg1GEAYAAFEbzUXgRZvAPQA+BUAAWNzPBdCF3UAdABlADuA6QDpQPQhZXIAoG4qAAJhaW95TRdQF1YXWhfyIW9uG2FyAGOgViI7gOoA6kDsIW9uAKBVIk1kbwB0ABdhAAFEcmIXZhdvAHQAAKBSIgDgNdgi3XKhmipuF3QXYQB2AGUAO4DoAOhAZKCWKm8AdAAAoJgqgKGZKmlscwCAF4UXhxfuInRlcnMAoOcjAKATIWSglSpvAHQAAKCXKoABYXBzAJMXlheiF2MAcgATYXQAeQBzogUinxcAAAAAoRdlAHQAAKAFInAAMaADIDMBqRerFwCgBCAAoAUgAAFnc7AXsRdLYXAAAKACIAABZ3C4F7sXbwBuABlhZgAA4DXYVt2AAWFscwDFF8sXzxdyAHOg1SJsAACg4yl1AHMAAKBxKmkAAKG1A2x21RfYF28AbgC1Y/VjAAJjc3V24BfoF/0XEBgAAWlv5BdWF3IAYwAAoFYiaQLuFwAAAADwF+0ADQThIW50AAFnbPUX+Rd0AHIAAKCWKuUhc3MAoJUqgAFhZWkAAxgGGAoYbABzAD1gcwB0AACgXyJ2AESgYSJEAACgeCrwImFyc2wAoOUpAAFEYRkYHRhvAHQAAKBTInIAcgAAoHEpgAFjZGkAJxgqGO0XcgAAoC8hbwD0AIwCAAFhaDEYMhi3YzuA8ADwQAABbXI5GD0YbAA7gOsA60BvAACgrCCAAWNpcABGGEgYSxhsACFgcwD0ACwEAAFlb08YVxhjAHQAYQB0AGkAbwDuABoEbgBlAG4AdABpAGEAbADlADME4Ql1GAAAgRgAAIMYiBgAAAAAoRilGAAAqhgAALsYvhjRGAAA1xgnGWwAbABpAG4AZwBkAG8AdABzAGUA8QBlF3kARGRtImFsZQAAoEAmgAFpbHIAjRiRGJ0Y7CFpZwCgA/tpApcYAAAAAJoYZwAAoAD7aQBnAACgBPsA4DXYI93sIWlnAKAB++whaWcA4GYAagCAAWFsdACvGLIYthh0AACgbSZpAGcAAKAC+24AcwAAoLElbwBmAJJh8AHCGAAAxhhmAADgNdhX3QABYWvJGMwYbADsAGsEdqDUIgCg2SphI3J0aW50AACgDSoAAWFv2hgiGQABY3PeGB8ZsQPnGP0YBRkSGRUZAAAdGbID7xjyGPQY9xj5GAAA+xg7gL0AvUAAoFMhO4C8ALxAAKBVIQCgWSEAoFshswEBGQAAAxkAoFQhAKBWIbQCCxkOGQAAAAAQGTuAvgC+QACgVyEAoFwhNQAAoFghtgEZGQAAGxkAoFohAKBdITgAAKBeIWwAAKBEIHcAbgAAoCIjYwByAADgNdi73IAIRWFiY2RlZmdpamxub3JzdHYARhlKGVoZXhlmGWkZkhmWGZkZnRmgGa0ZxhnLGc8Z4BkjGmygZyIAoIwqgAFjbXAAUBlTGVgZ9SF0ZfVhbQBhAOSgswM6FgCghipyImV2ZQAfYQABaXliGWUZcgBjAB1hM2RvAHQAIWGAoWUibHFzAMYEcBl6GfGhZSLOBAAAdhlsAGEAbgD0AN8EgKF+KmNkbACBGYQZjBljAACgqSpvAHQAb6CAKmyggioAoIQqZeDbIgD+cwAAoJQqcgAA4DXYJN3noGsirATtIWVsAKA3IWMAeQBTZIChdyJFYWoApxmpGasZAKCSKgCgpSoAoKQqAAJFYWVztBm2Gb0ZwhkAoGkicABwoIoq8iFveACgiipxoIgq8aCIKrUZaQBtAACg5yJwAGYAAOA12FjdYQB2AOUAYwIAAWNp0xnWGXIAAKAKIW0AAKFzImVs3BneGQCgjioAoJAqAIM+ADtjZGxxco0E6xn0GfgZ/BkBGgABY2nvGfEZAKCnKnIAAKB6Km8AdAAAoNci0CFhcgCglSl1ImVzdAAAoHwqgAJhZGVscwAKGvQZFhrVBCAa8AEPGgAAFBpwAHIAbwD4AFkZcgAAoHgpcQAAAWxxxAQbGmwAZQBzAPMASRlpAO0A5AQAAWVuJxouGnIjdG5lcXEAAOBpIgD+xQAsGgAFQWFiY2Vma29zeUAaQxpmGmoabRqDGocalhrCGtMacgDyAMwCAAJpbG1yShpOGlAaVBpyAHMA8ABxD2YAvWBpAGwA9AASBQABZHJYGlsaYwB5AEpkAKGUIWN3YBpkGmkAcgAAoEgpAKCtIWEAcgAAoA8h6SFyYyVhgAFhbHIAcxp7Gn8a8iF0c3WgZSZpAHQAAKBlJuwhaXAAoCYg4yFvbgCguSJyAADgNdgl3XMAAAFld4wakRphInJvdwAAoCUpYSJyb3cAAKAmKYACYW1vcHIAnxqjGqcauhq+GnIAcgAAoP8h9CFodACgOyJrAAABbHKsGrMaZSRmdGFycm93AACgqSHpJGdodGFycm93AKCqIWYAAOA12Fnd4iFhcgCgFSCAAWNsdADIGswa0BpyAADgNdi93GEAcwDoAGka8iFvaydhAAFicNca2xr1IWxsAKBDIOghZW4AoBAg4Qr2GgAA/RoAAAgbExsaGwAAIRs7GwAAAAA+G2IbmRuVG6sbAACyG80b0htjAHUAdABlADuA7QDtQAChYyBpeQEbBhtyAGMAO4DuAO5AOGQAAWN4CxsNG3kANWRjAGwAO4ChAKFAAAFmcssCFhsA4DXYJt1yAGEAdgBlADuA7ADsQIChSCFpbm8AJxsyGzYbAAFpbisbLxtuAHQAAKAMKnQAAKAtIuYhaW4AoNwpdABhAACgKSHsIWlnM2GAAWFvcABDG1sbXhuAAWNndABJG0sbWRtyACthgAFlbHAAcQVRG1UbaQBuAOUAyAVhAHIA9AByBWgAMWFmAACgtyJlAGQAtWEAoggiY2ZvdGkbbRt1G3kb4SFyZQCgBSFpAG4AdKAeImkAZQAAoN0pZABvAPQAWxsAoisiY2VscIEbhRuPG5QbYQBsAACguiIAAWdyiRuNG2UAcgDzACMQ4wCCG2EicmhrAACgFyryIW9kAKA8KgACY2dwdJ8boRukG6gbeQBRZG8AbgAvYWYAAOA12FrdYQC5Y3UAZQBzAHQAO4C/AL9AAAFjabUbuRtyAADgNdi+3G4AAKIIIkVkc3bCG8QbyBvQAwCg+SJvAHQAAKD1Inag9CIAoPMiaaBiIOwhZGUpYesB1hsAANkbYwB5AFZkbAA7gO8A70AAA2NmbW9zdeYb7hvyG/Ub+hsFHAABaXnqG+0bcgBjADVhOWRyAADgNdgn3eEhdGg3YnAAZgAA4DXYW93jAf8bAAADHHIAAOA12L/c8iFjeVhk6yFjeVRkAARhY2ZnaGpvcxUcGhwiHCYcKhwtHDAcNRzwIXBhdqC6A/BjAAFleR4cIRzkIWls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ZmdobG1vcHJzdHV3CiwNLBEsHSwnLDEsQCxLLFIsYix6LIQsjyzLLOgs7Sz/LAotcgDyAAkDYQByAACgYykAAWNyFSwbLHUAdABlADuA+gD6QPIACQ1yAOMBIywAACUseQBeZHYAZQBtYQABaXkrLDAscgBjADuA+wD7QENkgAFhYmgANyw6LD0scgDyANEO7CFhY3FhYQDyAOAOAAFpckQsSCzzIWh0AKB+KQDgNdgy3XIAYQB2AGUAO4D5APlAYQFWLF8scgAAAWxyWixcLACgvyEAoL4hbABrAACggCUAAWN0Zix2LG8CbCwAAAAAcyxyAG4AZaAcI3IAAKAcI28AcAAAoA8jcgBpAACg+CUAAWFsfiyBLGMAcgBrYTuAqACoQAABZ3CILIssbwBuAHNhZgAA4DXYZt0AA2FkaGxzdZksniynLLgsuyzFLHIAcgBvAPcACQ1vAHcAbgBhAHIAcgBvAPcA2A5hI3Jwb29uAAABbHKvLLMsZQBmAPQAWyxpAGcAaAD0AF0sdQDzAKYOaQAAocUDaGzBLMIs0mNvAG4AxWPwI2Fycm93cwCgyCGAAWNpdADRLOEs5CxvAtcsAAAAAN4scgBuAGWgHSNyAACgHSNvAHAAAKAOI24AZwBvYXIAaQAAoPklYwByAADgNdjK3IABZGlyAPMs9yz6LG8AdAAAoPAi7CFkZWlhaQBmoLUlAKC0JQABYW0DLQYtcgDyAMosbAA7gPwA/EDhIm5nbGUAoKcpgAdBQkRhY2RlZmxub3Byc3oAJy0qLTAtNC2bLZ0toS2/LcMtxy3TLdgt3C3gLfwtcgDyABADYQByAHag6CoAoOkqYQBzAOgA/gIAAW5yOC08LechcnQAoJwpgANla25wcnN0AJkpSC1NLVQtXi1iLYItYQBwAHAA4QAaHG8AdABoAGkAbgDnAKEXgAFoaXIAoSmzJFotbwBwAPQAdCVooJUh7wD4JgABaXVmLWotZwBtAOEAuygAAWJwbi14LXMjZXRuZXEAceCKIgD+AODLKgD+cyNldG5lcQBx4IsiAP4A4MwqAP4AAWhyhi2KLWUAdADhABIraSNhbmdsZQAAAWxyki2WLeUhZnQAoLIiaSJnaHQAAKCzInkAMmThIXNoAKCiIoABZWxyAKcttC24LWKiKCKuLQAAAACyLWEAcgAAoLsicQAAoFoi7CFpcACg7iIAAWJ0vC1eD2EA8gBfD3IAAOA12DPddAByAOkAlS1zAHUAAAFicM0t0C0A4IIi0iAA4IMi0iBwAGYAAOA12GfdcgBvAPAAWQt0AHIA6QCaLQABY3XkLegtcgAA4DXYy9wAAWJw7C30LW4AAAFFZXUt8S0A4IoiAP5uAAABRWV/LfktAOCLIgD+6SJnemFnAKCaKYADY2Vmb3BycwANLhAuJS4pLiMuLi40LukhcmN1YQABZGkULiEuAAFiZxguHC5hAHIAAKBfKmUAcaAnIgCgWSLlIXJwAKAYIXIAAOA12DTdcABmAADgNdho3WWgQCJhAHQA6ABqD2MAcgAA4DXYzNzjCuQRUC4AAFQuAABYLmIuAAAAAGMubS5wLnQuAAAAAIguki4AAJouJxIqEnQAcgDpAB0ScgAA4DXYNd0AAUFhWy5eLnIA8gDnAnIA8gCTB75jAAFBYWYuaS5yAPIA4AJyAPIAjAdhAPAAeh5pAHMAAKD7IoABZHB0APgReS6DLgABZmx9LoAuAOA12GnddQDzAP8RaQBtAOUABBIAAUFhiy6OLnIA8gDuAnIA8gCaBwABY3GVLgoScgAA4DXYzdwAAXB0nS6hLmwAdQDzACUScgDpACASAARhY2VmaW9zdbEuvC7ELsguzC7PLtQu2S5jAAABdXm2LrsudABlADuA/QD9QE9kAAFpecAuwy5yAGMAd2FLZG4AO4ClAKVAcgAA4DXYNt1jAHkAV2RwAGYAAOA12GrdYwByAADgNdjO3AABY23dLt8ueQBOZGwAO4D/AP9AAAVhY2RlZmhpb3N38y73Lv8uAi8MLxAvEy8YLx0vIi9jInV0ZQB6YQABYXn7Lv4u8iFvbn5hN2RvAHQAfGEAAWV0Bi8KL3QAcgDmAB8QYQC2Y3IAAOA12DfdYwB5ADZk5yJyYXJyAKDdIXAAZgAA4DXYa91jAHIAAOA12M/cAAFqbiYvKC8AoA0gagAAoAwg"), Bn = /* @__PURE__ */ wt("AAJhZ2xxBwARABMAFQBtAg0AAAAAAA8AcAAmYG8AcwAnYHQAPmB0ADxg9SFvdCJg");
var y;
(function(e) {
  e[e.VALUE_LENGTH = 49152] = "VALUE_LENGTH", e[e.FLAG13 = 8192] = "FLAG13", e[e.BRANCH_LENGTH = 8064] = "BRANCH_LENGTH", e[e.JUMP_TABLE = 127] = "JUMP_TABLE";
})(y || (y = {}));
var I;
(function(e) {
  e[e.NUM = 35] = "NUM", e[e.SEMI = 59] = "SEMI", e[e.EQUALS = 61] = "EQUALS", e[e.ZERO = 48] = "ZERO", e[e.NINE = 57] = "NINE", e[e.LOWER_A = 97] = "LOWER_A", e[e.LOWER_F = 102] = "LOWER_F", e[e.LOWER_X = 120] = "LOWER_X", e[e.LOWER_Z = 122] = "LOWER_Z", e[e.UPPER_A = 65] = "UPPER_A", e[e.UPPER_F = 70] = "UPPER_F", e[e.UPPER_Z = 90] = "UPPER_Z";
})(I || (I = {}));
const je = 32;
function pe(e) {
  return e >= I.ZERO && e <= I.NINE;
}
function Cn(e) {
  return e >= I.UPPER_A && e <= I.UPPER_F || e >= I.LOWER_A && e <= I.LOWER_F;
}
function wn(e) {
  return e >= I.UPPER_A && e <= I.UPPER_Z || e >= I.LOWER_A && e <= I.LOWER_Z || pe(e);
}
function bn(e) {
  return e === I.EQUALS || wn(e);
}
var b;
(function(e) {
  e[e.EntityStart = 0] = "EntityStart", e[e.NumericStart = 1] = "NumericStart", e[e.NumericDecimal = 2] = "NumericDecimal", e[e.NumericHex = 3] = "NumericHex", e[e.NamedEntity = 4] = "NamedEntity";
})(b || (b = {}));
var S;
(function(e) {
  e[e.Legacy = 0] = "Legacy", e[e.Strict = 1] = "Strict", e[e.Attribute = 2] = "Attribute";
})(S || (S = {}));
class yn {
  constructor(t, A, n) {
    this.decodeTree = t, this.emitCodePoint = A, this.errors = n, this.state = b.EntityStart, this.consumed = 1, this.result = 0, this.treeIndex = 0, this.excess = 1, this.decodeMode = S.Strict, this.runConsumed = 0;
  }
  /** Resets the instance to make it reusable. */
  startEntity(t) {
    this.decodeMode = t, this.state = b.EntityStart, this.result = 0, this.treeIndex = 0, this.excess = 1, this.consumed = 1, this.runConsumed = 0;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(t, A) {
    switch (this.state) {
      case b.EntityStart:
        return t.charCodeAt(A) === I.NUM ? (this.state = b.NumericStart, this.consumed += 1, this.stateNumericStart(t, A + 1)) : (this.state = b.NamedEntity, this.stateNamedEntity(t, A));
      case b.NumericStart:
        return this.stateNumericStart(t, A);
      case b.NumericDecimal:
        return this.stateNumericDecimal(t, A);
      case b.NumericHex:
        return this.stateNumericHex(t, A);
      case b.NamedEntity:
        return this.stateNamedEntity(t, A);
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericStart(t, A) {
    return A >= t.length ? -1 : (t.charCodeAt(A) | je) === I.LOWER_X ? (this.state = b.NumericHex, this.consumed += 1, this.stateNumericHex(t, A + 1)) : (this.state = b.NumericDecimal, this.stateNumericDecimal(t, A));
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(t, A) {
    for (; A < t.length; ) {
      const n = t.charCodeAt(A);
      if (pe(n) || Cn(n)) {
        const i = n <= I.NINE ? n - I.ZERO : (n | je) - I.LOWER_A + 10;
        this.result = this.result * 16 + i, this.consumed++, A++;
      } else
        return this.emitNumericEntity(n, 3);
    }
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(t, A) {
    for (; A < t.length; ) {
      const n = t.charCodeAt(A);
      if (pe(n))
        this.result = this.result * 10 + (n - I.ZERO), this.consumed++, A++;
      else
        return this.emitNumericEntity(n, 2);
    }
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   *
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(t, A) {
    var n;
    if (this.consumed <= A)
      return (n = this.errors) === null || n === void 0 || n.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
    if (t === I.SEMI)
      this.consumed += 1;
    else if (this.decodeMode === S.Strict)
      return 0;
    return this.emitCodePoint(pn(this.result), this.consumed), this.errors && (t !== I.SEMI && this.errors.missingSemicolonAfterCharacterReference(), this.errors.validateNumericCharacterReference(this.result)), this.consumed;
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(t, A) {
    const { decodeTree: n } = this;
    let i = n[this.treeIndex], s = (i & y.VALUE_LENGTH) >> 14;
    for (; A < t.length; ) {
      if (s === 0 && i & y.FLAG13) {
        const a = (i & y.BRANCH_LENGTH) >> 7;
        if (this.runConsumed === 0) {
          const o = i & y.JUMP_TABLE;
          if (t.charCodeAt(A) !== o)
            return this.result === 0 ? 0 : this.emitNotTerminatedNamedEntity();
          A++, this.excess++, this.runConsumed++;
        }
        for (; this.runConsumed < a; ) {
          if (A >= t.length)
            return -1;
          const o = this.runConsumed - 1, l = n[this.treeIndex + 1 + (o >> 1)], h = o % 2 === 0 ? l & 255 : l >> 8 & 255;
          if (t.charCodeAt(A) !== h)
            return this.runConsumed = 0, this.result === 0 ? 0 : this.emitNotTerminatedNamedEntity();
          A++, this.excess++, this.runConsumed++;
        }
        this.runConsumed = 0, this.treeIndex += 1 + (a >> 1), i = n[this.treeIndex], s = (i & y.VALUE_LENGTH) >> 14;
      }
      if (A >= t.length)
        break;
      const r = t.charCodeAt(A);
      if (r === I.SEMI && s !== 0 && i & y.FLAG13)
        return this.emitNamedEntityData(this.treeIndex, s, this.consumed + this.excess);
      if (this.treeIndex = kn(n, i, this.treeIndex + Math.max(1, s), r), this.treeIndex < 0)
        return this.result === 0 || // If we are parsing an attribute
        this.decodeMode === S.Attribute && // We shouldn't have consumed any characters after the entity,
        (s === 0 || // And there should be no invalid characters.
        bn(r)) ? 0 : this.emitNotTerminatedNamedEntity();
      if (i = n[this.treeIndex], s = (i & y.VALUE_LENGTH) >> 14, s !== 0) {
        if (r === I.SEMI)
          return this.emitNamedEntityData(this.treeIndex, s, this.consumed + this.excess);
        this.decodeMode !== S.Strict && !(i & y.FLAG13) && (this.result = this.treeIndex, this.consumed += this.excess, this.excess = 0);
      }
      A++, this.excess++;
    }
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   *
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    var t;
    const { result: A, decodeTree: n } = this, i = (n[A] & y.VALUE_LENGTH) >> 14;
    return this.emitNamedEntityData(A, i, this.consumed), (t = this.errors) === null || t === void 0 || t.missingSemicolonAfterCharacterReference(), this.consumed;
  }
  /**
   * Emit a named entity.
   *
   * @param result The index of the entity in the decode tree.
   * @param valueLength The number of bytes in the entity.
   * @param consumed The number of characters consumed.
   *
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(t, A, n) {
    const { decodeTree: i } = this;
    return this.emitCodePoint(A === 1 ? i[t] & ~(y.VALUE_LENGTH | y.FLAG13) : i[t + 1], n), A === 3 && this.emitCodePoint(i[t + 2], n), n;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   *
   * @returns The number of characters consumed.
   */
  end() {
    var t;
    switch (this.state) {
      case b.NamedEntity:
        return this.result !== 0 && (this.decodeMode !== S.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      case b.NumericDecimal:
        return this.emitNumericEntity(0, 2);
      case b.NumericHex:
        return this.emitNumericEntity(0, 3);
      case b.NumericStart:
        return (t = this.errors) === null || t === void 0 || t.absenceOfDigitsInNumericCharacterReference(this.consumed), 0;
      case b.EntityStart:
        return 0;
    }
  }
}
function kn(e, t, A, n) {
  const i = (t & y.BRANCH_LENGTH) >> 7, s = t & y.JUMP_TABLE;
  if (i === 0)
    return s !== 0 && n === s ? A : -1;
  if (s) {
    const l = n - s;
    return l < 0 || l >= i ? -1 : e[A + l] - 1;
  }
  const r = i + 1 >> 1;
  let a = 0, o = i - 1;
  for (; a <= o; ) {
    const l = a + o >>> 1, h = l >> 1, p = e[A + h] >> (l & 1) * 8 & 255;
    if (p < n)
      a = l + 1;
    else if (p > n)
      o = l - 1;
    else
      return e[A + r + l];
  }
  return -1;
}
var g;
(function(e) {
  e[e.Tab = 9] = "Tab", e[e.NewLine = 10] = "NewLine", e[e.FormFeed = 12] = "FormFeed", e[e.CarriageReturn = 13] = "CarriageReturn", e[e.Space = 32] = "Space", e[e.ExclamationMark = 33] = "ExclamationMark", e[e.Number = 35] = "Number", e[e.Amp = 38] = "Amp", e[e.SingleQuote = 39] = "SingleQuote", e[e.DoubleQuote = 34] = "DoubleQuote", e[e.Dash = 45] = "Dash", e[e.Slash = 47] = "Slash", e[e.Zero = 48] = "Zero", e[e.Nine = 57] = "Nine", e[e.Semi = 59] = "Semi", e[e.Lt = 60] = "Lt", e[e.Eq = 61] = "Eq", e[e.Gt = 62] = "Gt", e[e.Questionmark = 63] = "Questionmark", e[e.UpperA = 65] = "UpperA", e[e.LowerA = 97] = "LowerA", e[e.UpperF = 70] = "UpperF", e[e.LowerF = 102] = "LowerF", e[e.UpperZ = 90] = "UpperZ", e[e.LowerZ = 122] = "LowerZ", e[e.LowerX = 120] = "LowerX", e[e.OpeningSquareBracket = 91] = "OpeningSquareBracket";
})(g || (g = {}));
var c;
(function(e) {
  e[e.Text = 1] = "Text", e[e.BeforeTagName = 2] = "BeforeTagName", e[e.InTagName = 3] = "InTagName", e[e.InSelfClosingTag = 4] = "InSelfClosingTag", e[e.BeforeClosingTagName = 5] = "BeforeClosingTagName", e[e.InClosingTagName = 6] = "InClosingTagName", e[e.AfterClosingTagName = 7] = "AfterClosingTagName", e[e.BeforeAttributeName = 8] = "BeforeAttributeName", e[e.InAttributeName = 9] = "InAttributeName", e[e.AfterAttributeName = 10] = "AfterAttributeName", e[e.BeforeAttributeValue = 11] = "BeforeAttributeValue", e[e.InAttributeValueDq = 12] = "InAttributeValueDq", e[e.InAttributeValueSq = 13] = "InAttributeValueSq", e[e.InAttributeValueNq = 14] = "InAttributeValueNq", e[e.BeforeDeclaration = 15] = "BeforeDeclaration", e[e.InDeclaration = 16] = "InDeclaration", e[e.InProcessingInstruction = 17] = "InProcessingInstruction", e[e.BeforeComment = 18] = "BeforeComment", e[e.CDATASequence = 19] = "CDATASequence", e[e.InSpecialComment = 20] = "InSpecialComment", e[e.InCommentLike = 21] = "InCommentLike", e[e.BeforeSpecialS = 22] = "BeforeSpecialS", e[e.BeforeSpecialT = 23] = "BeforeSpecialT", e[e.SpecialStartSequence = 24] = "SpecialStartSequence", e[e.InSpecialTag = 25] = "InSpecialTag", e[e.InEntity = 26] = "InEntity";
})(c || (c = {}));
function K(e) {
  return e === g.Space || e === g.NewLine || e === g.Tab || e === g.FormFeed || e === g.CarriageReturn;
}
function Ae(e) {
  return e === g.Slash || e === g.Gt || K(e);
}
function xn(e) {
  return e >= g.LowerA && e <= g.LowerZ || e >= g.UpperA && e <= g.UpperZ;
}
var W;
(function(e) {
  e[e.NoValue = 0] = "NoValue", e[e.Unquoted = 1] = "Unquoted", e[e.Single = 2] = "Single", e[e.Double = 3] = "Double";
})(W || (W = {}));
const C = {
  Cdata: new Uint8Array([67, 68, 65, 84, 65, 91]),
  // CDATA[
  CdataEnd: new Uint8Array([93, 93, 62]),
  // ]]>
  CommentEnd: new Uint8Array([45, 45, 62]),
  // `-->`
  ScriptEnd: new Uint8Array([60, 47, 115, 99, 114, 105, 112, 116]),
  // `<\/script`
  StyleEnd: new Uint8Array([60, 47, 115, 116, 121, 108, 101]),
  // `</style`
  TitleEnd: new Uint8Array([60, 47, 116, 105, 116, 108, 101]),
  // `</title`
  TextareaEnd: new Uint8Array([
    60,
    47,
    116,
    101,
    120,
    116,
    97,
    114,
    101,
    97
  ]),
  // `</textarea`
  XmpEnd: new Uint8Array([60, 47, 120, 109, 112])
  // `</xmp`
};
class Qn {
  constructor({ xmlMode: t = !1, decodeEntities: A = !0 }, n) {
    this.cbs = n, this.state = c.Text, this.buffer = "", this.sectionStart = 0, this.index = 0, this.entityStart = 0, this.baseState = c.Text, this.isSpecial = !1, this.running = !0, this.offset = 0, this.currentSequence = void 0, this.sequenceIndex = 0, this.xmlMode = t, this.decodeEntities = A, this.entityDecoder = new yn(t ? Bn : In, (i, s) => this.emitCodePoint(i, s));
  }
  reset() {
    this.state = c.Text, this.buffer = "", this.sectionStart = 0, this.index = 0, this.baseState = c.Text, this.currentSequence = void 0, this.running = !0, this.offset = 0;
  }
  write(t) {
    this.offset += this.buffer.length, this.buffer = t, this.parse();
  }
  end() {
    this.running && this.finish();
  }
  pause() {
    this.running = !1;
  }
  resume() {
    this.running = !0, this.index < this.buffer.length + this.offset && this.parse();
  }
  stateText(t) {
    t === g.Lt || !this.decodeEntities && this.fastForwardTo(g.Lt) ? (this.index > this.sectionStart && this.cbs.ontext(this.sectionStart, this.index), this.state = c.BeforeTagName, this.sectionStart = this.index) : this.decodeEntities && t === g.Amp && this.startEntity();
  }
  stateSpecialStartSequence(t) {
    const A = this.sequenceIndex === this.currentSequence.length;
    if (!(A ? (
      // If we are at the end of the sequence, make sure the tag name has ended
      Ae(t)
    ) : (
      // Otherwise, do a case-insensitive comparison
      (t | 32) === this.currentSequence[this.sequenceIndex]
    )))
      this.isSpecial = !1;
    else if (!A) {
      this.sequenceIndex++;
      return;
    }
    this.sequenceIndex = 0, this.state = c.InTagName, this.stateInTagName(t);
  }
  /** Look for an end tag. For <title> tags, also decode entities. */
  stateInSpecialTag(t) {
    if (this.sequenceIndex === this.currentSequence.length) {
      if (t === g.Gt || K(t)) {
        const A = this.index - this.currentSequence.length;
        if (this.sectionStart < A) {
          const n = this.index;
          this.index = A, this.cbs.ontext(this.sectionStart, A), this.index = n;
        }
        this.isSpecial = !1, this.sectionStart = A + 2, this.stateInClosingTagName(t);
        return;
      }
      this.sequenceIndex = 0;
    }
    (t | 32) === this.currentSequence[this.sequenceIndex] ? this.sequenceIndex += 1 : this.sequenceIndex === 0 ? this.currentSequence === C.TitleEnd ? this.decodeEntities && t === g.Amp && this.startEntity() : this.fastForwardTo(g.Lt) && (this.sequenceIndex = 1) : this.sequenceIndex = +(t === g.Lt);
  }
  stateCDATASequence(t) {
    t === C.Cdata[this.sequenceIndex] ? ++this.sequenceIndex === C.Cdata.length && (this.state = c.InCommentLike, this.currentSequence = C.CdataEnd, this.sequenceIndex = 0, this.sectionStart = this.index + 1) : (this.sequenceIndex = 0, this.state = c.InDeclaration, this.stateInDeclaration(t));
  }
  /**
   * When we wait for one specific character, we can speed things up
   * by skipping through the buffer until we find it.
   *
   * @returns Whether the character was found.
   */
  fastForwardTo(t) {
    for (; ++this.index < this.buffer.length + this.offset; )
      if (this.buffer.charCodeAt(this.index - this.offset) === t)
        return !0;
    return this.index = this.buffer.length + this.offset - 1, !1;
  }
  /**
   * Comments and CDATA end with `-->` and `]]>`.
   *
   * Their common qualities are:
   * - Their end sequences have a distinct character they start with.
   * - That character is then repeated, so we have to check multiple repeats.
   * - All characters but the start character of the sequence can be skipped.
   */
  stateInCommentLike(t) {
    t === this.currentSequence[this.sequenceIndex] ? ++this.sequenceIndex === this.currentSequence.length && (this.currentSequence === C.CdataEnd ? this.cbs.oncdata(this.sectionStart, this.index, 2) : this.cbs.oncomment(this.sectionStart, this.index, 2), this.sequenceIndex = 0, this.sectionStart = this.index + 1, this.state = c.Text) : this.sequenceIndex === 0 ? this.fastForwardTo(this.currentSequence[0]) && (this.sequenceIndex = 1) : t !== this.currentSequence[this.sequenceIndex - 1] && (this.sequenceIndex = 0);
  }
  /**
   * HTML only allows ASCII alpha characters (a-z and A-Z) at the beginning of a tag name.
   *
   * XML allows a lot more characters here (@see https://www.w3.org/TR/REC-xml/#NT-NameStartChar).
   * We allow anything that wouldn't end the tag.
   */
  isTagStartChar(t) {
    return this.xmlMode ? !Ae(t) : xn(t);
  }
  startSpecial(t, A) {
    this.isSpecial = !0, this.currentSequence = t, this.sequenceIndex = A, this.state = c.SpecialStartSequence;
  }
  stateBeforeTagName(t) {
    if (t === g.ExclamationMark)
      this.state = c.BeforeDeclaration, this.sectionStart = this.index + 1;
    else if (t === g.Questionmark)
      this.state = c.InProcessingInstruction, this.sectionStart = this.index + 1;
    else if (this.isTagStartChar(t)) {
      const A = t | 32;
      this.sectionStart = this.index, this.xmlMode ? this.state = c.InTagName : A === C.ScriptEnd[2] ? this.state = c.BeforeSpecialS : A === C.TitleEnd[2] || A === C.XmpEnd[2] ? this.state = c.BeforeSpecialT : this.state = c.InTagName;
    } else t === g.Slash ? this.state = c.BeforeClosingTagName : (this.state = c.Text, this.stateText(t));
  }
  stateInTagName(t) {
    Ae(t) && (this.cbs.onopentagname(this.sectionStart, this.index), this.sectionStart = -1, this.state = c.BeforeAttributeName, this.stateBeforeAttributeName(t));
  }
  stateBeforeClosingTagName(t) {
    K(t) || (t === g.Gt ? this.state = c.Text : (this.state = this.isTagStartChar(t) ? c.InClosingTagName : c.InSpecialComment, this.sectionStart = this.index));
  }
  stateInClosingTagName(t) {
    (t === g.Gt || K(t)) && (this.cbs.onclosetag(this.sectionStart, this.index), this.sectionStart = -1, this.state = c.AfterClosingTagName, this.stateAfterClosingTagName(t));
  }
  stateAfterClosingTagName(t) {
    (t === g.Gt || this.fastForwardTo(g.Gt)) && (this.state = c.Text, this.sectionStart = this.index + 1);
  }
  stateBeforeAttributeName(t) {
    t === g.Gt ? (this.cbs.onopentagend(this.index), this.isSpecial ? (this.state = c.InSpecialTag, this.sequenceIndex = 0) : this.state = c.Text, this.sectionStart = this.index + 1) : t === g.Slash ? this.state = c.InSelfClosingTag : K(t) || (this.state = c.InAttributeName, this.sectionStart = this.index);
  }
  stateInSelfClosingTag(t) {
    t === g.Gt ? (this.cbs.onselfclosingtag(this.index), this.state = c.Text, this.sectionStart = this.index + 1, this.isSpecial = !1) : K(t) || (this.state = c.BeforeAttributeName, this.stateBeforeAttributeName(t));
  }
  stateInAttributeName(t) {
    (t === g.Eq || Ae(t)) && (this.cbs.onattribname(this.sectionStart, this.index), this.sectionStart = this.index, this.state = c.AfterAttributeName, this.stateAfterAttributeName(t));
  }
  stateAfterAttributeName(t) {
    t === g.Eq ? this.state = c.BeforeAttributeValue : t === g.Slash || t === g.Gt ? (this.cbs.onattribend(W.NoValue, this.sectionStart), this.sectionStart = -1, this.state = c.BeforeAttributeName, this.stateBeforeAttributeName(t)) : K(t) || (this.cbs.onattribend(W.NoValue, this.sectionStart), this.state = c.InAttributeName, this.sectionStart = this.index);
  }
  stateBeforeAttributeValue(t) {
    t === g.DoubleQuote ? (this.state = c.InAttributeValueDq, this.sectionStart = this.index + 1) : t === g.SingleQuote ? (this.state = c.InAttributeValueSq, this.sectionStart = this.index + 1) : K(t) || (this.sectionStart = this.index, this.state = c.InAttributeValueNq, this.stateInAttributeValueNoQuotes(t));
  }
  handleInAttributeValue(t, A) {
    t === A || !this.decodeEntities && this.fastForwardTo(A) ? (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = -1, this.cbs.onattribend(A === g.DoubleQuote ? W.Double : W.Single, this.index + 1), this.state = c.BeforeAttributeName) : this.decodeEntities && t === g.Amp && this.startEntity();
  }
  stateInAttributeValueDoubleQuotes(t) {
    this.handleInAttributeValue(t, g.DoubleQuote);
  }
  stateInAttributeValueSingleQuotes(t) {
    this.handleInAttributeValue(t, g.SingleQuote);
  }
  stateInAttributeValueNoQuotes(t) {
    K(t) || t === g.Gt ? (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = -1, this.cbs.onattribend(W.Unquoted, this.index), this.state = c.BeforeAttributeName, this.stateBeforeAttributeName(t)) : this.decodeEntities && t === g.Amp && this.startEntity();
  }
  stateBeforeDeclaration(t) {
    t === g.OpeningSquareBracket ? (this.state = c.CDATASequence, this.sequenceIndex = 0) : this.state = t === g.Dash ? c.BeforeComment : c.InDeclaration;
  }
  stateInDeclaration(t) {
    (t === g.Gt || this.fastForwardTo(g.Gt)) && (this.cbs.ondeclaration(this.sectionStart, this.index), this.state = c.Text, this.sectionStart = this.index + 1);
  }
  stateInProcessingInstruction(t) {
    (t === g.Gt || this.fastForwardTo(g.Gt)) && (this.cbs.onprocessinginstruction(this.sectionStart, this.index), this.state = c.Text, this.sectionStart = this.index + 1);
  }
  stateBeforeComment(t) {
    t === g.Dash ? (this.state = c.InCommentLike, this.currentSequence = C.CommentEnd, this.sequenceIndex = 2, this.sectionStart = this.index + 1) : this.state = c.InDeclaration;
  }
  stateInSpecialComment(t) {
    (t === g.Gt || this.fastForwardTo(g.Gt)) && (this.cbs.oncomment(this.sectionStart, this.index, 0), this.state = c.Text, this.sectionStart = this.index + 1);
  }
  stateBeforeSpecialS(t) {
    const A = t | 32;
    A === C.ScriptEnd[3] ? this.startSpecial(C.ScriptEnd, 4) : A === C.StyleEnd[3] ? this.startSpecial(C.StyleEnd, 4) : (this.state = c.InTagName, this.stateInTagName(t));
  }
  stateBeforeSpecialT(t) {
    switch (t | 32) {
      case C.TitleEnd[3]: {
        this.startSpecial(C.TitleEnd, 4);
        break;
      }
      case C.TextareaEnd[3]: {
        this.startSpecial(C.TextareaEnd, 4);
        break;
      }
      case C.XmpEnd[3]: {
        this.startSpecial(C.XmpEnd, 4);
        break;
      }
      default:
        this.state = c.InTagName, this.stateInTagName(t);
    }
  }
  startEntity() {
    this.baseState = this.state, this.state = c.InEntity, this.entityStart = this.index, this.entityDecoder.startEntity(this.xmlMode ? S.Strict : this.baseState === c.Text || this.baseState === c.InSpecialTag ? S.Legacy : S.Attribute);
  }
  stateInEntity() {
    const t = this.index - this.offset, A = this.entityDecoder.write(this.buffer, t);
    if (A >= 0)
      this.state = this.baseState, A === 0 && (this.index -= 1);
    else {
      if (t < this.buffer.length && this.buffer.charCodeAt(t) === g.Amp) {
        this.state = this.baseState, this.index -= 1;
        return;
      }
      this.index = this.offset + this.buffer.length - 1;
    }
  }
  /**
   * Remove data that has already been consumed from the buffer.
   */
  cleanup() {
    this.running && this.sectionStart !== this.index && (this.state === c.Text || this.state === c.InSpecialTag && this.sequenceIndex === 0 ? (this.cbs.ontext(this.sectionStart, this.index), this.sectionStart = this.index) : (this.state === c.InAttributeValueDq || this.state === c.InAttributeValueSq || this.state === c.InAttributeValueNq) && (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = this.index));
  }
  shouldContinue() {
    return this.index < this.buffer.length + this.offset && this.running;
  }
  /**
   * Iterates through the buffer, calling the function corresponding to the current state.
   *
   * States that are more likely to be hit are higher up, as a performance improvement.
   */
  parse() {
    for (; this.shouldContinue(); ) {
      const t = this.buffer.charCodeAt(this.index - this.offset);
      switch (this.state) {
        case c.Text: {
          this.stateText(t);
          break;
        }
        case c.SpecialStartSequence: {
          this.stateSpecialStartSequence(t);
          break;
        }
        case c.InSpecialTag: {
          this.stateInSpecialTag(t);
          break;
        }
        case c.CDATASequence: {
          this.stateCDATASequence(t);
          break;
        }
        case c.InAttributeValueDq: {
          this.stateInAttributeValueDoubleQuotes(t);
          break;
        }
        case c.InAttributeName: {
          this.stateInAttributeName(t);
          break;
        }
        case c.InCommentLike: {
          this.stateInCommentLike(t);
          break;
        }
        case c.InSpecialComment: {
          this.stateInSpecialComment(t);
          break;
        }
        case c.BeforeAttributeName: {
          this.stateBeforeAttributeName(t);
          break;
        }
        case c.InTagName: {
          this.stateInTagName(t);
          break;
        }
        case c.InClosingTagName: {
          this.stateInClosingTagName(t);
          break;
        }
        case c.BeforeTagName: {
          this.stateBeforeTagName(t);
          break;
        }
        case c.AfterAttributeName: {
          this.stateAfterAttributeName(t);
          break;
        }
        case c.InAttributeValueSq: {
          this.stateInAttributeValueSingleQuotes(t);
          break;
        }
        case c.BeforeAttributeValue: {
          this.stateBeforeAttributeValue(t);
          break;
        }
        case c.BeforeClosingTagName: {
          this.stateBeforeClosingTagName(t);
          break;
        }
        case c.AfterClosingTagName: {
          this.stateAfterClosingTagName(t);
          break;
        }
        case c.BeforeSpecialS: {
          this.stateBeforeSpecialS(t);
          break;
        }
        case c.BeforeSpecialT: {
          this.stateBeforeSpecialT(t);
          break;
        }
        case c.InAttributeValueNq: {
          this.stateInAttributeValueNoQuotes(t);
          break;
        }
        case c.InSelfClosingTag: {
          this.stateInSelfClosingTag(t);
          break;
        }
        case c.InDeclaration: {
          this.stateInDeclaration(t);
          break;
        }
        case c.BeforeDeclaration: {
          this.stateBeforeDeclaration(t);
          break;
        }
        case c.BeforeComment: {
          this.stateBeforeComment(t);
          break;
        }
        case c.InProcessingInstruction: {
          this.stateInProcessingInstruction(t);
          break;
        }
        case c.InEntity: {
          this.stateInEntity();
          break;
        }
      }
      this.index++;
    }
    this.cleanup();
  }
  finish() {
    this.state === c.InEntity && (this.entityDecoder.end(), this.state = this.baseState), this.handleTrailingData(), this.cbs.onend();
  }
  /** Handle any trailing data. */
  handleTrailingData() {
    const t = this.buffer.length + this.offset;
    this.sectionStart >= t || (this.state === c.InCommentLike ? this.currentSequence === C.CdataEnd ? this.cbs.oncdata(this.sectionStart, t, 0) : this.cbs.oncomment(this.sectionStart, t, 0) : this.state === c.InTagName || this.state === c.BeforeAttributeName || this.state === c.BeforeAttributeValue || this.state === c.AfterAttributeName || this.state === c.InAttributeName || this.state === c.InAttributeValueSq || this.state === c.InAttributeValueDq || this.state === c.InAttributeValueNq || this.state === c.InClosingTagName || this.cbs.ontext(this.sectionStart, t));
  }
  emitCodePoint(t, A) {
    this.baseState !== c.Text && this.baseState !== c.InSpecialTag ? (this.sectionStart < this.entityStart && this.cbs.onattribdata(this.sectionStart, this.entityStart), this.sectionStart = this.entityStart + A, this.index = this.sectionStart - 1, this.cbs.onattribentity(t)) : (this.sectionStart < this.entityStart && this.cbs.ontext(this.sectionStart, this.entityStart), this.sectionStart = this.entityStart + A, this.index = this.sectionStart - 1, this.cbs.ontextentity(t, this.sectionStart));
  }
}
const M = /* @__PURE__ */ new Set([
  "input",
  "option",
  "optgroup",
  "select",
  "button",
  "datalist",
  "textarea"
]), f = /* @__PURE__ */ new Set(["p"]), Pe = /* @__PURE__ */ new Set(["thead", "tbody"]), qe = /* @__PURE__ */ new Set(["dd", "dt"]), _e = /* @__PURE__ */ new Set(["rt", "rp"]), Dn = /* @__PURE__ */ new Map([
  ["tr", /* @__PURE__ */ new Set(["tr", "th", "td"])],
  ["th", /* @__PURE__ */ new Set(["th"])],
  ["td", /* @__PURE__ */ new Set(["thead", "th", "td"])],
  ["body", /* @__PURE__ */ new Set(["head", "link", "script"])],
  ["li", /* @__PURE__ */ new Set(["li"])],
  ["p", f],
  ["h1", f],
  ["h2", f],
  ["h3", f],
  ["h4", f],
  ["h5", f],
  ["h6", f],
  ["select", M],
  ["input", M],
  ["output", M],
  ["button", M],
  ["datalist", M],
  ["textarea", M],
  ["option", /* @__PURE__ */ new Set(["option"])],
  ["optgroup", /* @__PURE__ */ new Set(["optgroup", "option"])],
  ["dd", qe],
  ["dt", qe],
  ["address", f],
  ["article", f],
  ["aside", f],
  ["blockquote", f],
  ["details", f],
  ["div", f],
  ["dl", f],
  ["fieldset", f],
  ["figcaption", f],
  ["figure", f],
  ["footer", f],
  ["form", f],
  ["header", f],
  ["hr", f],
  ["main", f],
  ["nav", f],
  ["ol", f],
  ["pre", f],
  ["section", f],
  ["table", f],
  ["ul", f],
  ["rt", _e],
  ["rp", _e],
  ["tbody", Pe],
  ["tfoot", Pe]
]), En = /* @__PURE__ */ new Set([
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
]), ze = /* @__PURE__ */ new Set(["math", "svg"]), $e = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignobject",
  "desc",
  "title"
]), Sn = /\s|\//;
class Wn {
  constructor(t, A = {}) {
    var n, i, s, r, a, o;
    this.options = A, this.startIndex = 0, this.endIndex = 0, this.openTagStart = 0, this.tagname = "", this.attribname = "", this.attribvalue = "", this.attribs = null, this.stack = [], this.buffers = [], this.bufferOffset = 0, this.writeIndex = 0, this.ended = !1, this.cbs = t ?? {}, this.htmlMode = !this.options.xmlMode, this.lowerCaseTagNames = (n = A.lowerCaseTags) !== null && n !== void 0 ? n : this.htmlMode, this.lowerCaseAttributeNames = (i = A.lowerCaseAttributeNames) !== null && i !== void 0 ? i : this.htmlMode, this.recognizeSelfClosing = (s = A.recognizeSelfClosing) !== null && s !== void 0 ? s : !this.htmlMode, this.tokenizer = new ((r = A.Tokenizer) !== null && r !== void 0 ? r : Qn)(this.options, this), this.foreignContext = [!this.htmlMode], (o = (a = this.cbs).onparserinit) === null || o === void 0 || o.call(a, this);
  }
  // Tokenizer event handlers
  /** @internal */
  ontext(t, A) {
    var n, i;
    const s = this.getSlice(t, A);
    this.endIndex = A - 1, (i = (n = this.cbs).ontext) === null || i === void 0 || i.call(n, s), this.startIndex = A;
  }
  /** @internal */
  ontextentity(t, A) {
    var n, i;
    this.endIndex = A - 1, (i = (n = this.cbs).ontext) === null || i === void 0 || i.call(n, Xe(t)), this.startIndex = A;
  }
  /**
   * Checks if the current tag is a void element. Override this if you want
   * to specify your own additional void elements.
   */
  isVoidElement(t) {
    return this.htmlMode && En.has(t);
  }
  /** @internal */
  onopentagname(t, A) {
    this.endIndex = A;
    let n = this.getSlice(t, A);
    this.lowerCaseTagNames && (n = n.toLowerCase()), this.emitOpenTag(n);
  }
  emitOpenTag(t) {
    var A, n, i, s;
    this.openTagStart = this.startIndex, this.tagname = t;
    const r = this.htmlMode && Dn.get(t);
    if (r)
      for (; this.stack.length > 0 && r.has(this.stack[0]); ) {
        const a = this.stack.shift();
        (n = (A = this.cbs).onclosetag) === null || n === void 0 || n.call(A, a, !0);
      }
    this.isVoidElement(t) || (this.stack.unshift(t), this.htmlMode && (ze.has(t) ? this.foreignContext.unshift(!0) : $e.has(t) && this.foreignContext.unshift(!1))), (s = (i = this.cbs).onopentagname) === null || s === void 0 || s.call(i, t), this.cbs.onopentag && (this.attribs = {});
  }
  endOpenTag(t) {
    var A, n;
    this.startIndex = this.openTagStart, this.attribs && ((n = (A = this.cbs).onopentag) === null || n === void 0 || n.call(A, this.tagname, this.attribs, t), this.attribs = null), this.cbs.onclosetag && this.isVoidElement(this.tagname) && this.cbs.onclosetag(this.tagname, !0), this.tagname = "";
  }
  /** @internal */
  onopentagend(t) {
    this.endIndex = t, this.endOpenTag(!1), this.startIndex = t + 1;
  }
  /** @internal */
  onclosetag(t, A) {
    var n, i, s, r, a, o, l, h;
    this.endIndex = A;
    let u = this.getSlice(t, A);
    if (this.lowerCaseTagNames && (u = u.toLowerCase()), this.htmlMode && (ze.has(u) || $e.has(u)) && this.foreignContext.shift(), this.isVoidElement(u))
      this.htmlMode && u === "br" && ((r = (s = this.cbs).onopentagname) === null || r === void 0 || r.call(s, "br"), (o = (a = this.cbs).onopentag) === null || o === void 0 || o.call(a, "br", {}, !0), (h = (l = this.cbs).onclosetag) === null || h === void 0 || h.call(l, "br", !1));
    else {
      const p = this.stack.indexOf(u);
      if (p !== -1)
        for (let B = 0; B <= p; B++) {
          const m = this.stack.shift();
          (i = (n = this.cbs).onclosetag) === null || i === void 0 || i.call(n, m, B !== p);
        }
      else this.htmlMode && u === "p" && (this.emitOpenTag("p"), this.closeCurrentTag(!0));
    }
    this.startIndex = A + 1;
  }
  /** @internal */
  onselfclosingtag(t) {
    this.endIndex = t, this.recognizeSelfClosing || this.foreignContext[0] ? (this.closeCurrentTag(!1), this.startIndex = t + 1) : this.onopentagend(t);
  }
  closeCurrentTag(t) {
    var A, n;
    const i = this.tagname;
    this.endOpenTag(t), this.stack[0] === i && ((n = (A = this.cbs).onclosetag) === null || n === void 0 || n.call(A, i, !t), this.stack.shift());
  }
  /** @internal */
  onattribname(t, A) {
    this.startIndex = t;
    const n = this.getSlice(t, A);
    this.attribname = this.lowerCaseAttributeNames ? n.toLowerCase() : n;
  }
  /** @internal */
  onattribdata(t, A) {
    this.attribvalue += this.getSlice(t, A);
  }
  /** @internal */
  onattribentity(t) {
    this.attribvalue += Xe(t);
  }
  /** @internal */
  onattribend(t, A) {
    var n, i;
    this.endIndex = A, (i = (n = this.cbs).onattribute) === null || i === void 0 || i.call(n, this.attribname, this.attribvalue, t === W.Double ? '"' : t === W.Single ? "'" : t === W.NoValue ? void 0 : null), this.attribs && !Object.prototype.hasOwnProperty.call(this.attribs, this.attribname) && (this.attribs[this.attribname] = this.attribvalue), this.attribvalue = "";
  }
  getInstructionName(t) {
    const A = t.search(Sn);
    let n = A < 0 ? t : t.substr(0, A);
    return this.lowerCaseTagNames && (n = n.toLowerCase()), n;
  }
  /** @internal */
  ondeclaration(t, A) {
    this.endIndex = A;
    const n = this.getSlice(t, A);
    if (this.cbs.onprocessinginstruction) {
      const i = this.getInstructionName(n);
      this.cbs.onprocessinginstruction(`!${i}`, `!${n}`);
    }
    this.startIndex = A + 1;
  }
  /** @internal */
  onprocessinginstruction(t, A) {
    this.endIndex = A;
    const n = this.getSlice(t, A);
    if (this.cbs.onprocessinginstruction) {
      const i = this.getInstructionName(n);
      this.cbs.onprocessinginstruction(`?${i}`, `?${n}`);
    }
    this.startIndex = A + 1;
  }
  /** @internal */
  oncomment(t, A, n) {
    var i, s, r, a;
    this.endIndex = A, (s = (i = this.cbs).oncomment) === null || s === void 0 || s.call(i, this.getSlice(t, A - n)), (a = (r = this.cbs).oncommentend) === null || a === void 0 || a.call(r), this.startIndex = A + 1;
  }
  /** @internal */
  oncdata(t, A, n) {
    var i, s, r, a, o, l, h, u, p, B;
    this.endIndex = A;
    const m = this.getSlice(t, A - n);
    !this.htmlMode || this.options.recognizeCDATA ? ((s = (i = this.cbs).oncdatastart) === null || s === void 0 || s.call(i), (a = (r = this.cbs).ontext) === null || a === void 0 || a.call(r, m), (l = (o = this.cbs).oncdataend) === null || l === void 0 || l.call(o)) : ((u = (h = this.cbs).oncomment) === null || u === void 0 || u.call(h, `[CDATA[${m}]]`), (B = (p = this.cbs).oncommentend) === null || B === void 0 || B.call(p)), this.startIndex = A + 1;
  }
  /** @internal */
  onend() {
    var t, A;
    if (this.cbs.onclosetag) {
      this.endIndex = this.startIndex;
      for (let n = 0; n < this.stack.length; n++)
        this.cbs.onclosetag(this.stack[n], !0);
    }
    (A = (t = this.cbs).onend) === null || A === void 0 || A.call(t);
  }
  /**
   * Resets the parser to a blank state, ready to parse a new HTML document
   */
  reset() {
    var t, A, n, i;
    (A = (t = this.cbs).onreset) === null || A === void 0 || A.call(t), this.tokenizer.reset(), this.tagname = "", this.attribname = "", this.attribs = null, this.stack.length = 0, this.startIndex = 0, this.endIndex = 0, (i = (n = this.cbs).onparserinit) === null || i === void 0 || i.call(n, this), this.buffers.length = 0, this.foreignContext.length = 0, this.foreignContext.unshift(!this.htmlMode), this.bufferOffset = 0, this.writeIndex = 0, this.ended = !1;
  }
  /**
   * Resets the parser, then parses a complete document and
   * pushes it to the handler.
   *
   * @param data Document to parse.
   */
  parseComplete(t) {
    this.reset(), this.end(t);
  }
  getSlice(t, A) {
    for (; t - this.bufferOffset >= this.buffers[0].length; )
      this.shiftBuffer();
    let n = this.buffers[0].slice(t - this.bufferOffset, A - this.bufferOffset);
    for (; A - this.bufferOffset > this.buffers[0].length; )
      this.shiftBuffer(), n += this.buffers[0].slice(0, A - this.bufferOffset);
    return n;
  }
  shiftBuffer() {
    this.bufferOffset += this.buffers[0].length, this.writeIndex--, this.buffers.shift();
  }
  /**
   * Parses a chunk of data and calls the corresponding callbacks.
   *
   * @param chunk Chunk to parse.
   */
  write(t) {
    var A, n;
    if (this.ended) {
      (n = (A = this.cbs).onerror) === null || n === void 0 || n.call(A, new Error(".write() after done!"));
      return;
    }
    this.buffers.push(t), this.tokenizer.running && (this.tokenizer.write(t), this.writeIndex++);
  }
  /**
   * Parses the end of the buffer and clears the stack, calls onend.
   *
   * @param chunk Optional final chunk to parse.
   */
  end(t) {
    var A, n;
    if (this.ended) {
      (n = (A = this.cbs).onerror) === null || n === void 0 || n.call(A, new Error(".end() after done!"));
      return;
    }
    t && this.write(t), this.ended = !0, this.tokenizer.end();
  }
  /**
   * Pauses parsing. The parser won't emit events until `resume` is called.
   */
  pause() {
    this.tokenizer.pause();
  }
  /**
   * Resumes parsing after `pause` was called.
   */
  resume() {
    for (this.tokenizer.resume(); this.tokenizer.running && this.writeIndex < this.buffers.length; )
      this.tokenizer.write(this.buffers[this.writeIndex++]);
    this.ended && this.tokenizer.end();
  }
  /**
   * Alias of `write`, for backwards compatibility.
   *
   * @param chunk Chunk to parse.
   * @deprecated
   */
  parseChunk(t) {
    this.write(t);
  }
  /**
   * Alias of `end`, for backwards compatibility.
   *
   * @param chunk Optional final chunk to parse.
   * @deprecated
   */
  done(t) {
    this.end(t);
  }
}
function Fn(e, t) {
  const A = new Nt(void 0, t);
  return new Wn(A, t).end(e), A.root;
}
const T = {
  defaultMerge: Symbol("deepmerge-ts: default merge"),
  skip: Symbol("deepmerge-ts: skip")
};
T.defaultMerge;
function Kn(e, t) {
  const A = {
    key: t.key,
    parents: t.parents,
    values: t.values,
    result: t.result
  }, n = e?.hierarchy;
  return {
    ...A,
    hierarchy: n === void 0 ? [A] : [...n, A]
  };
}
function Gn(e, t) {
  return e.includes(void 0) ? e.filter((A) => A !== void 0) : e;
}
function X(e, t, A) {
  return A === T.defaultMerge || e.useImplicitDefaultMerging && A === void 0 && e.mergeFunctions[t] !== e.defaultMergeFunctions[t];
}
function Nn(e, t) {
  return {
    ...t,
    ...Object.fromEntries(Object.entries(e).filter(([A]) => Object.hasOwn(t, A)).map(([A, n]) => n === !1 ? [A, t.mergeOthers] : typeof n == "function" ? [A, n] : [A, t[A]]))
  };
}
function Yn(e, t, A) {
  return e.flat();
}
function Ln(e, t, A) {
  const n = /* @__PURE__ */ new Set();
  for (const i of e)
    for (const s of i)
      n.add(s);
  return n;
}
function Jn(e, t, A) {
  return e.at(-1);
}
var k;
(function(e) {
  e[e.NOT = 0] = "NOT", e[e.RECORD = 1] = "RECORD", e[e.ARRAY = 2] = "ARRAY", e[e.SET = 3] = "SET", e[e.MAP = 4] = "MAP", e[e.OTHER = 5] = "OTHER";
})(k || (k = {}));
function se(e) {
  return typeof e != "object" || e === null ? k.NOT : Array.isArray(e) ? k.ARRAY : Zn(e) ? k.RECORD : e instanceof Set ? k.SET : e instanceof Map ? k.MAP : k.OTHER;
}
function Rn(e) {
  const t = /* @__PURE__ */ new Set();
  for (const A of e) {
    const n = Object.keys(A);
    for (const s of n)
      t.add(s);
    const i = Object.getOwnPropertySymbols(A);
    if (i.length > 0)
      for (const s of i)
        Object.prototype.propertyIsEnumerable.call(A, s) && t.add(s);
  }
  return t;
}
function Ie(e) {
  const t = Object.getOwnPropertySymbols(e).filter((A) => Object.prototype.propertyIsEnumerable.call(e, A));
  return [...Object.keys(e), ...t];
}
function Be(e, t) {
  return typeof e == "object" && Object.prototype.propertyIsEnumerable.call(e, t);
}
function Zn(e) {
  const t = Object.getPrototypeOf(e);
  if (t === null || t === Object.prototype)
    return !0;
  const A = Object.prototype.toString.call(e);
  if (A !== "[object Object]" && A !== "[object Module]")
    return !1;
  const { constructor: n } = e;
  if (n === void 0)
    return !0;
  const i = n.prototype;
  if (i === null || typeof i != "object")
    return !1;
  const s = Object.prototype.toString.call(i);
  return !(s !== "[object Object]" && s !== "[object Module]" || !Object.hasOwn(i, "isPrototypeOf"));
}
function O(e, t, A) {
  if (t === void 0 || t.length === 0)
    return 0;
  let n = 1;
  for (let i = t.length - 1; i >= 0; i--) {
    const { parents: s } = t[i];
    if (s[A] === e || s.includes(e))
      return n;
    n += 1;
  }
  return 0;
}
function Ne(e) {
  return e?.hierarchy;
}
function Hn(e, t, A) {
  if (e.length === 2) {
    const n = {}, i = (a, o) => {
      const l = t.metaDataUpdater(A, {
        key: a,
        parents: e,
        values: o,
        result: n
      }), h = he(o, t, l);
      h !== T.skip && (a === "__proto__" ? Object.defineProperty(n, a, {
        value: h,
        configurable: !0,
        enumerable: !0,
        writable: !0
      }) : n[a] = h);
    }, s = e[0], r = e[1];
    for (const a of Ie(s))
      i(a, Be(r, a) ? [s[a], r[a]] : [s[a]]);
    for (const a of Ie(r))
      Be(s, a) || i(a, [r[a]]);
    return n;
  }
  return Un(e, t, A);
}
function Un(e, t, A) {
  const n = {};
  for (const i of Rn(e)) {
    const s = [];
    for (const o of e)
      Be(o, i) && s.push(o[i]);
    const r = t.metaDataUpdater(A, {
      key: i,
      parents: e,
      values: s,
      result: n
    }), a = he(s, t, r);
    a !== T.skip && (i === "__proto__" ? Object.defineProperty(n, i, {
      value: a,
      configurable: !0,
      enumerable: !0,
      writable: !0
    }) : n[i] = a);
  }
  return n;
}
function Mn(e, t, A) {
  const n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  for (const s of e)
    for (const [r, a] of s) {
      const o = i.get(r);
      o === void 0 ? i.set(r, [a]) : o.push(a);
    }
  for (const [s, r] of i) {
    const a = t.metaDataUpdater(A, {
      key: s,
      parents: e,
      values: r,
      result: n
    }), o = he(r, t, a);
    o !== T.skip && n.set(s, o);
  }
  return n;
}
function bt(e, t, A) {
  if (typeof e != "object" || e === null)
    return e;
  const n = Ne(A), i = O(e, n, 0);
  if (n !== void 0 && i > 0)
    return n[n.length - i]?.result;
  if (se(e) === k.RECORD) {
    const r = e;
    let a = !1;
    const o = {};
    for (const l of Ie(r)) {
      const h = r[l], u = t.metaDataUpdater(A, {
        key: l,
        parents: [r],
        values: [h],
        result: o
      }), p = bt(h, t, u);
      p !== h && (a = !0), l === "__proto__" ? Object.defineProperty(o, l, {
        value: p,
        configurable: !0,
        enumerable: !0,
        writable: !0
      }) : o[l] = p;
    }
    return a ? o : e;
  }
  return e;
}
function On(e, t, A, n) {
  const i = t[0], s = Ne(n);
  for (let r = 1; r < e.length; r++)
    if (t[r] !== i) {
      const a = t.at(-1);
      return a === 0 ? bt(e.at(-1), A, n) : s?.[s.length - a]?.result;
    }
  return s?.[s.length - i]?.result;
}
const vn = {
  mergeRecords: Hn,
  mergeArrays: Yn,
  mergeSets: Ln,
  mergeMaps: Mn,
  mergeCircularReferences: On,
  mergeOthers: Jn
};
function yt(e = {}, t) {
  const A = Vn(e, n);
  function n(...i) {
    return he(i, A, void 0);
  }
  return n;
}
function Vn(e, t) {
  const A = vn, n = Kn;
  return {
    defaultMergeFunctions: A,
    mergeFunctions: Nn(e, A),
    metaDataUpdater: typeof e.metaDataUpdater == "function" ? e.metaDataUpdater : n,
    deepmerge: t,
    useImplicitDefaultMerging: e.enableImplicitDefaultMerging ?? !1,
    filterValues: e.filterValues === !1 ? void 0 : typeof e.filterValues == "function" ? e.filterValues : Gn,
    maxDepth: typeof e.maxDepth == "number" && !Number.isNaN(e.maxDepth) && e.maxDepth >= 0 ? e.maxDepth : 1e3,
    actions: T
  };
}
function he(e, t, A) {
  const n = t.filterValues?.(e, A) ?? e;
  if (n.length === 0)
    return;
  const i = Ne(A), s = i?.length ?? (typeof A == "number" ? A : A?.depth ?? 0);
  if (t.maxDepth !== void 0 && s >= t.maxDepth)
    return P(n, t, A);
  if (n.length === 1) {
    if (i !== void 0) {
      const a = O(n[0], i, 0);
      if (a > 0)
        return i[i.length - a]?.result ?? i[i.length - a]?.parents[0];
    }
    return P(n, t, A);
  }
  const r = se(n[0]);
  if (r !== k.NOT && r !== k.OTHER)
    if (n.length === 2) {
      if (se(n[1]) !== r)
        return P(n, t, A);
      const a = O(n[0], i, 0), o = O(n[1], i, 1);
      if (a !== 0 || o !== 0)
        return et(n, [a, o], t, A);
    } else {
      const a = new Array(n.length);
      a[0] = O(n[0], i, 0);
      for (let o = 1; o < n.length; o++) {
        if (se(n[o]) !== r)
          return P(n, t, A);
        a[o] = O(n[o], i, o);
      }
      if (a.some((o) => o !== 0))
        return et(n, a, t, A);
    }
  switch (r) {
    case k.RECORD:
      return Tn(n, t, A);
    case k.ARRAY:
      return Xn(n, t, A);
    case k.SET:
      return jn(n, t, A);
    case k.MAP:
      return Pn(n, t, A);
    default:
      return P(n, t, A);
  }
}
function Tn(e, t, A) {
  const n = t.mergeFunctions.mergeRecords(e, t, A);
  return X(t, "mergeRecords", n) ? t.defaultMergeFunctions.mergeRecords(e, t, A) : n;
}
function Xn(e, t, A) {
  const n = t.mergeFunctions.mergeArrays(e, t, A);
  return X(t, "mergeArrays", n) ? t.defaultMergeFunctions.mergeArrays(e) : n;
}
function jn(e, t, A) {
  const n = t.mergeFunctions.mergeSets(e, t, A);
  return X(t, "mergeSets", n) ? t.defaultMergeFunctions.mergeSets(e) : n;
}
function Pn(e, t, A) {
  const n = t.mergeFunctions.mergeMaps(e, t, A);
  return X(t, "mergeMaps", n) ? t.defaultMergeFunctions.mergeMaps(e, t, A) : n;
}
function et(e, t, A, n) {
  const i = A.mergeFunctions.mergeCircularReferences(e, t, A, n);
  return X(A, "mergeCircularReferences", i) ? A.defaultMergeFunctions.mergeCircularReferences(e, t, A, n) : i;
}
function P(e, t, A) {
  const n = t.mergeFunctions.mergeOthers(e, t, A);
  return X(t, "mergeOthers", n) ? t.defaultMergeFunctions.mergeOthers(e) : n;
}
function Ye(e, t, A = () => {
}) {
  if (e === void 0) {
    const n = function(...i) {
      return t(n, ...i);
    };
    return n;
  }
  return e >= 0 ? function(...n) {
    return t(Ye(e - 1, t, A), ...n);
  } : A;
}
function kt(e, t) {
  let A = 0, n = e.length;
  for (; A < n && e[A] === t; )
    ++A;
  for (; n > A && e[n - 1] === t; )
    --n;
  return A > 0 || n < e.length ? e.substring(A, n) : e;
}
function qn(e, t) {
  let A = e.length;
  for (; A > 0 && e[A - 1] === t; )
    --A;
  return A < e.length ? e.substring(0, A) : e;
}
function _n(e) {
  return e.replace(/[\s\S]/g, (t) => "\\u" + t.charCodeAt().toString(16).padStart(4, "0"));
}
function V(e, t) {
  for (const A of t) {
    if (!e)
      return;
    e = e[A];
  }
  return e;
}
function tt(e, t = "a", A = 26) {
  const n = [];
  do
    e -= 1, n.push(e % A), e = e / A >> 0;
  while (e > 0);
  const i = t.charCodeAt(0);
  return n.reverse().map((s) => String.fromCharCode(i + s)).join("");
}
const de = ["I", "X", "C", "M"], At = ["V", "L", "D"];
function nt(e) {
  return [...e + ""].map((t) => +t).reverse().map((t, A) => t % 5 < 4 ? (t < 5 ? "" : At[A]) + de[A].repeat(t % 5) : de[A] + (t < 5 ? At[A] : de[A + 1])).reverse().join("");
}
class xt {
  /**
   * Creates an instance of InlineTextBuilder.
   *
   * If `maxLineLength` is not provided then it is either `options.wordwrap` or unlimited.
   *
   * @param { Options } options           HtmlToText options.
   * @param { number }  [ maxLineLength ] This builder will try to wrap text to fit this line length.
   */
  constructor(t, A = void 0) {
    this.lines = [], this.nextLineWords = [], this.maxLineLength = A || t.wordwrap || Number.MAX_VALUE, this.nextLineAvailableChars = this.maxLineLength, this.wrapCharacters = V(t, ["longWordSplit", "wrapCharacters"]) || [], this.forceWrapOnLimit = V(t, ["longWordSplit", "forceWrapOnLimit"]) || !1, this.stashedSpace = !1, this.wordBreakOpportunity = !1;
  }
  /**
   * Add a new word.
   *
   * @param { string } word A word to add.
   * @param { boolean } [noWrap] Don't wrap text even if the line is too long.
   */
  pushWord(t, A = !1) {
    this.nextLineAvailableChars <= 0 && !A && this.startNewLine();
    const n = this.nextLineWords.length === 0, i = t.length + (n ? 0 : 1);
    if (i <= this.nextLineAvailableChars || A)
      this.nextLineWords.push(t), this.nextLineAvailableChars -= i;
    else {
      const [s, ...r] = this.splitLongWord(t);
      n || this.startNewLine(), this.nextLineWords.push(s), this.nextLineAvailableChars -= s.length;
      for (const a of r)
        this.startNewLine(), this.nextLineWords.push(a), this.nextLineAvailableChars -= a.length;
    }
  }
  /**
   * Pop a word from the currently built line.
   * This doesn't affect completed lines.
   *
   * @returns { string }
   */
  popWord() {
    const t = this.nextLineWords.pop();
    if (t !== void 0) {
      const A = this.nextLineWords.length === 0, n = t.length + (A ? 0 : 1);
      this.nextLineAvailableChars += n;
    }
    return t;
  }
  /**
   * Concat a word to the last word already in the builder.
   * Adds a new word in case there are no words yet in the last line.
   *
   * @param { string } word A word to be concatenated.
   * @param { boolean } [noWrap] Don't wrap text even if the line is too long.
   */
  concatWord(t, A = !1) {
    if (this.wordBreakOpportunity && t.length > this.nextLineAvailableChars)
      this.pushWord(t, A), this.wordBreakOpportunity = !1;
    else {
      const n = this.popWord();
      this.pushWord(n ? n.concat(t) : t, A);
    }
  }
  /**
   * Add current line (and more empty lines if provided argument > 1) to the list of complete lines and start a new one.
   *
   * @param { number } n Number of line breaks that will be added to the resulting string.
   */
  startNewLine(t = 1) {
    this.lines.push(this.nextLineWords), t > 1 && this.lines.push(...Array.from({ length: t - 1 }, () => [])), this.nextLineWords = [], this.nextLineAvailableChars = this.maxLineLength;
  }
  /**
   * No words in this builder.
   *
   * @returns { boolean }
   */
  isEmpty() {
    return this.lines.length === 0 && this.nextLineWords.length === 0;
  }
  clear() {
    this.lines.length = 0, this.nextLineWords.length = 0, this.nextLineAvailableChars = this.maxLineLength;
  }
  /**
   * Join all lines of words inside the InlineTextBuilder into a complete string.
   *
   * @returns { string }
   */
  toString() {
    return [...this.lines, this.nextLineWords].map((t) => t.join(" ")).join(`
`);
  }
  /**
   * Split a long word up to fit within the word wrap limit.
   * Use either a character to split looking back from the word wrap limit,
   * or truncate to the word wrap limit.
   *
   * @param   { string }   word Input word.
   * @returns { string[] }      Parts of the word.
   */
  splitLongWord(t) {
    const A = [];
    let n = 0;
    for (; t.length > this.maxLineLength; ) {
      const i = t.substring(0, this.maxLineLength), s = t.substring(this.maxLineLength), r = i.lastIndexOf(this.wrapCharacters[n]);
      if (r > -1)
        t = i.substring(r + 1) + s, A.push(i.substring(0, r + 1));
      else if (n++, n < this.wrapCharacters.length)
        t = i + s;
      else {
        if (this.forceWrapOnLimit) {
          if (A.push(i), t = s, t.length > this.maxLineLength)
            continue;
        } else
          t = i + s;
        break;
      }
    }
    return A.push(t), A;
  }
}
class ee {
  constructor(t = null) {
    this.next = t;
  }
  getRoot() {
    return this.next ? this.next : this;
  }
}
class E extends ee {
  constructor(t, A = null, n = 1, i = void 0) {
    super(A), this.leadingLineBreaks = n, this.inlineTextBuilder = new xt(t, i), this.rawText = "", this.stashedLineBreaks = 0, this.isPre = A && A.isPre, this.isNoWrap = A && A.isNoWrap;
  }
}
class it extends E {
  constructor(t, A = null, {
    interRowLineBreaks: n = 1,
    leadingLineBreaks: i = 2,
    maxLineLength: s = void 0,
    maxPrefixLength: r = 0,
    prefixAlign: a = "left"
  } = {}) {
    super(t, A, i, s), this.maxPrefixLength = r, this.prefixAlign = a, this.interRowLineBreaks = n;
  }
}
class L extends E {
  constructor(t, A = null, {
    leadingLineBreaks: n = 1,
    maxLineLength: i = void 0,
    prefix: s = ""
  } = {}) {
    super(t, A, n, i), this.prefix = s;
  }
}
class st extends ee {
  constructor(t = null) {
    super(t), this.rows = [], this.isPre = t && t.isPre, this.isNoWrap = t && t.isNoWrap;
  }
}
class rt extends ee {
  constructor(t = null) {
    super(t), this.cells = [], this.isPre = t && t.isPre, this.isNoWrap = t && t.isNoWrap;
  }
}
class J extends ee {
  constructor(t, A = null, n = void 0) {
    super(A), this.inlineTextBuilder = new xt(t, n), this.rawText = "", this.stashedLineBreaks = 0, this.isPre = A && A.isPre, this.isNoWrap = A && A.isNoWrap;
  }
}
class zn extends ee {
  constructor(t = null, A) {
    super(t), this.transform = A;
  }
}
function $n(e) {
  return [...e].map((t) => "\\u" + t.charCodeAt(0).toString(16).padStart(4, "0")).join("");
}
class ei {
  /**
   * Creates an instance of WhitespaceProcessor.
   *
   * @param { Options } options    HtmlToText options.
   * @memberof WhitespaceProcessor
   */
  constructor(t) {
    this.whitespaceChars = t.preserveNewlines ? t.whitespaceCharacters.replace(/\n/g, "") : t.whitespaceCharacters;
    const A = $n(this.whitespaceChars);
    if (this.leadingWhitespaceRe = new RegExp(`^[${A}]`), this.trailingWhitespaceRe = new RegExp(`[${A}]$`), this.allWhitespaceOrEmptyRe = new RegExp(`^[${A}]*$`), this.newlineOrNonWhitespaceRe = new RegExp(`(\\n|[^\\n${A}])`, "g"), this.newlineOrNonNewlineStringRe = new RegExp("(\\n|[^\\n]+)", "g"), t.preserveNewlines) {
      const n = new RegExp(`\\n|[^\\n${A}]+`, "gm");
      this.shrinkWrapAdd = function(i, s, r = (o) => o, a = !1) {
        if (!i)
          return;
        const o = s.stashedSpace;
        let l = !1, h = n.exec(i);
        if (h)
          for (l = !0, h[0] === `
` ? s.startNewLine() : o || this.testLeadingWhitespace(i) ? s.pushWord(r(h[0]), a) : s.concatWord(r(h[0]), a); (h = n.exec(i)) !== null; )
            h[0] === `
` ? s.startNewLine() : s.pushWord(r(h[0]), a);
        s.stashedSpace = o && !l || this.testTrailingWhitespace(i);
      };
    } else {
      const n = new RegExp(`[^${A}]+`, "g");
      this.shrinkWrapAdd = function(i, s, r = (o) => o, a = !1) {
        if (!i)
          return;
        const o = s.stashedSpace;
        let l = !1, h = n.exec(i);
        if (h)
          for (l = !0, o || this.testLeadingWhitespace(i) ? s.pushWord(r(h[0]), a) : s.concatWord(r(h[0]), a); (h = n.exec(i)) !== null; )
            s.pushWord(r(h[0]), a);
        s.stashedSpace = o && !l || this.testTrailingWhitespace(i);
      };
    }
  }
  /**
   * Add text with only minimal processing.
   * Everything between newlines considered a single word.
   * No whitespace is trimmed.
   * Not affected by preserveNewlines option - `\n` always starts a new line.
   *
   * `noWrap` argument is `true` by default - this won't start a new line
   * even if there is not enough space left in the current line.
   *
   * @param { string }            text              Input text.
   * @param { InlineTextBuilder } inlineTextBuilder A builder to receive processed text.
   * @param { boolean }           [noWrap] Don't wrap text even if the line is too long.
   */
  addLiteral(t, A, n = !0) {
    if (!t)
      return;
    const i = A.stashedSpace;
    let s = !1, r = this.newlineOrNonNewlineStringRe.exec(t);
    if (r)
      for (s = !0, r[0] === `
` ? A.startNewLine() : i ? A.pushWord(r[0], n) : A.concatWord(r[0], n); (r = this.newlineOrNonNewlineStringRe.exec(t)) !== null; )
        r[0] === `
` ? A.startNewLine() : A.pushWord(r[0], n);
    A.stashedSpace = i && !s;
  }
  /**
   * Test whether the given text starts with HTML whitespace character.
   *
   * @param   { string }  text  The string to test.
   * @returns { boolean }
   */
  testLeadingWhitespace(t) {
    return this.leadingWhitespaceRe.test(t);
  }
  /**
   * Test whether the given text ends with HTML whitespace character.
   *
   * @param   { string }  text  The string to test.
   * @returns { boolean }
   */
  testTrailingWhitespace(t) {
    return this.trailingWhitespaceRe.test(t);
  }
  /**
   * Test whether the given text contains any non-whitespace characters.
   *
   * @param   { string }  text  The string to test.
   * @returns { boolean }
   */
  testContainsWords(t) {
    return !this.allWhitespaceOrEmptyRe.test(t);
  }
  /**
   * Return the number of newlines if there are no words.
   *
   * If any word is found then return zero regardless of the actual number of newlines.
   *
   * @param   { string }  text  Input string.
   * @returns { number }
   */
  countNewlinesNoWords(t) {
    this.newlineOrNonWhitespaceRe.lastIndex = 0;
    let A = 0, n;
    for (; (n = this.newlineOrNonWhitespaceRe.exec(t)) !== null; )
      if (n[0] === `
`)
        A++;
      else
        return 0;
    return A;
  }
}
class ti {
  /**
   * Creates an instance of BlockTextBuilder.
   *
   * @param { Options } options HtmlToText options.
   * @param { import('selderee').Picker<DomNode, TagDefinition> } picker Selectors decision tree picker.
   * @param { any} [metadata] Optional metadata for HTML document, for use in formatters.
   */
  constructor(t, A, n = void 0) {
    this.options = t, this.picker = A, this.metadata = n, this.whitespaceProcessor = new ei(t), this._stackItem = new E(t), this._wordTransformer = void 0;
  }
  /**
   * Put a word-by-word transform function onto the transformations stack.
   *
   * Mainly used for uppercasing. Can be bypassed to add unformatted text such as URLs.
   *
   * Word transformations applied before wrapping.
   *
   * @param { (str: string) => string } wordTransform Word transformation function.
   */
  pushWordTransform(t) {
    this._wordTransformer = new zn(this._wordTransformer, t);
  }
  /**
   * Remove a function from the word transformations stack.
   *
   * @returns { (str: string) => string } A function that was removed.
   */
  popWordTransform() {
    if (!this._wordTransformer)
      return;
    const t = this._wordTransformer.transform;
    return this._wordTransformer = this._wordTransformer.next, t;
  }
  /**
   * Ignore wordwrap option in followup inline additions and disable automatic wrapping.
   */
  startNoWrap() {
    this._stackItem.isNoWrap = !0;
  }
  /**
   * Return automatic wrapping to behavior defined by options.
   */
  stopNoWrap() {
    this._stackItem.isNoWrap = !1;
  }
  /** @returns { (str: string) => string } */
  _getCombinedWordTransformer() {
    const t = this._wordTransformer ? (n) => Qt(n, this._wordTransformer) : void 0, A = this.options.encodeCharacters;
    return t ? A ? (n) => A(t(n)) : t : A;
  }
  _popStackItem() {
    const t = this._stackItem;
    return this._stackItem = t.next, t;
  }
  /**
   * Add a line break into currently built block.
   */
  addLineBreak() {
    (this._stackItem instanceof E || this._stackItem instanceof L || this._stackItem instanceof J) && (this._stackItem.isPre ? this._stackItem.rawText += `
` : this._stackItem.inlineTextBuilder.startNewLine());
  }
  /**
   * Allow to break line in case directly following text will not fit.
   */
  addWordBreakOpportunity() {
    (this._stackItem instanceof E || this._stackItem instanceof L || this._stackItem instanceof J) && (this._stackItem.inlineTextBuilder.wordBreakOpportunity = !0);
  }
  /**
   * Add a node inline into the currently built block.
   *
   * @param { string } str
   * Text content of a node to add.
   *
   * @param { object } [param1]
   * Object holding the parameters of the operation.
   *
   * @param { boolean } [param1.noWordTransform]
   * Ignore word transformers if there are any.
   * Don't encode characters as well.
   * (Use this for things like URL addresses).
   */
  addInline(t, { noWordTransform: A = !1 } = {}) {
    if (this._stackItem instanceof E || this._stackItem instanceof L || this._stackItem instanceof J) {
      if (this._stackItem.isPre) {
        this._stackItem.rawText += t;
        return;
      }
      if (!(t.length === 0 || // empty string
      this._stackItem.stashedLineBreaks && // stashed linebreaks make whitespace irrelevant
      !this.whitespaceProcessor.testContainsWords(t))) {
        if (this.options.preserveNewlines) {
          const n = this.whitespaceProcessor.countNewlinesNoWords(t);
          if (n > 0) {
            this._stackItem.inlineTextBuilder.startNewLine(n);
            return;
          }
        }
        this._stackItem.stashedLineBreaks && this._stackItem.inlineTextBuilder.startNewLine(this._stackItem.stashedLineBreaks), this.whitespaceProcessor.shrinkWrapAdd(
          t,
          this._stackItem.inlineTextBuilder,
          A ? void 0 : this._getCombinedWordTransformer(),
          this._stackItem.isNoWrap
        ), this._stackItem.stashedLineBreaks = 0;
      }
    }
  }
  /**
   * Add a string inline into the currently built block.
   *
   * Use this for markup elements that don't have to adhere
   * to text layout rules.
   *
   * @param { string } str Text to add.
   */
  addLiteral(t) {
    if ((this._stackItem instanceof E || this._stackItem instanceof L || this._stackItem instanceof J) && t.length !== 0) {
      if (this._stackItem.isPre) {
        this._stackItem.rawText += t;
        return;
      }
      this._stackItem.stashedLineBreaks && this._stackItem.inlineTextBuilder.startNewLine(this._stackItem.stashedLineBreaks), this.whitespaceProcessor.addLiteral(
        t,
        this._stackItem.inlineTextBuilder,
        this._stackItem.isNoWrap
      ), this._stackItem.stashedLineBreaks = 0;
    }
  }
  /**
   * Start building a new block.
   *
   * @param { object } [param0]
   * Object holding the parameters of the block.
   *
   * @param { number } [param0.leadingLineBreaks]
   * This block should have at least this number of line breaks to separate it from any preceding block.
   *
   * @param { number }  [param0.reservedLineLength]
   * Reserve this number of characters on each line for block markup.
   *
   * @param { boolean } [param0.isPre]
   * Should HTML whitespace be preserved inside this block.
   */
  openBlock({ leadingLineBreaks: t = 1, reservedLineLength: A = 0, isPre: n = !1 } = {}) {
    const i = Math.max(20, this._stackItem.inlineTextBuilder.maxLineLength - A);
    this._stackItem = new E(
      this.options,
      this._stackItem,
      t,
      i
    ), n && (this._stackItem.isPre = !0);
  }
  /**
   * Finalize currently built block, add it's content to the parent block.
   *
   * @param { object } [param0]
   * Object holding the parameters of the block.
   *
   * @param { number } [param0.trailingLineBreaks]
   * This block should have at least this number of line breaks to separate it from any following block.
   *
   * @param { (str: string) => string } [param0.blockTransform]
   * A function to transform the block text before adding to the parent block.
   * This happens after word wrap and should be used in combination with reserved line length
   * in order to keep line lengths correct.
   * Used for whole block markup.
   */
  closeBlock({ trailingLineBreaks: t = 1, blockTransform: A = void 0 } = {}) {
    const n = this._popStackItem(), i = A ? A(Y(n)) : Y(n);
    ne(this._stackItem, i, n.leadingLineBreaks, Math.max(n.stashedLineBreaks, t));
  }
  /**
   * Start building a new list.
   *
   * @param { object } [param0]
   * Object holding the parameters of the list.
   *
   * @param { number } [param0.maxPrefixLength]
   * Length of the longest list item prefix.
   * If not supplied or too small then list items won't be aligned properly.
   *
   * @param { 'left' | 'right' } [param0.prefixAlign]
   * Specify how prefixes of different lengths have to be aligned
   * within a column.
   *
   * @param { number } [param0.interRowLineBreaks]
   * Minimum number of line breaks between list items.
   *
   * @param { number } [param0.leadingLineBreaks]
   * This list should have at least this number of line breaks to separate it from any preceding block.
   */
  openList({ maxPrefixLength: t = 0, prefixAlign: A = "left", interRowLineBreaks: n = 1, leadingLineBreaks: i = 2 } = {}) {
    this._stackItem = new it(this.options, this._stackItem, {
      interRowLineBreaks: n,
      leadingLineBreaks: i,
      maxLineLength: this._stackItem.inlineTextBuilder.maxLineLength,
      maxPrefixLength: t,
      prefixAlign: A
    });
  }
  /**
   * Start building a new list item.
   *
   * @param {object} param0
   * Object holding the parameters of the list item.
   *
   * @param { string } [param0.prefix]
   * Prefix for this list item (item number, bullet point, etc).
   */
  openListItem({ prefix: t = "" } = {}) {
    if (!(this._stackItem instanceof it))
      throw new Error("Can't add a list item to something that is not a list! Check the formatter.");
    const A = this._stackItem, n = Math.max(t.length, A.maxPrefixLength), i = Math.max(20, A.inlineTextBuilder.maxLineLength - n);
    this._stackItem = new L(this.options, A, {
      prefix: t,
      maxLineLength: i,
      leadingLineBreaks: A.interRowLineBreaks
    });
  }
  /**
   * Finalize currently built list item, add it's content to the parent list.
   */
  closeListItem() {
    const t = this._popStackItem(), A = t.next, n = Math.max(t.prefix.length, A.maxPrefixLength), i = `
` + " ".repeat(n), r = (A.prefixAlign === "right" ? t.prefix.padStart(n) : t.prefix.padEnd(n)) + Y(t).replace(/\n/g, i);
    ne(
      A,
      r,
      t.leadingLineBreaks,
      Math.max(t.stashedLineBreaks, A.interRowLineBreaks)
    );
  }
  /**
   * Finalize currently built list, add it's content to the parent block.
   *
   * @param { object } param0
   * Object holding the parameters of the list.
   *
   * @param { number } [param0.trailingLineBreaks]
   * This list should have at least this number of line breaks to separate it from any following block.
   */
  closeList({ trailingLineBreaks: t = 2 } = {}) {
    const A = this._popStackItem(), n = Y(A);
    n && ne(this._stackItem, n, A.leadingLineBreaks, t);
  }
  /**
   * Start building a table.
   */
  openTable() {
    this._stackItem = new st(this._stackItem);
  }
  /**
   * Start building a table row.
   */
  openTableRow() {
    if (!(this._stackItem instanceof st))
      throw new Error("Can't add a table row to something that is not a table! Check the formatter.");
    this._stackItem = new rt(this._stackItem);
  }
  /**
   * Start building a table cell.
   *
   * @param { object } [param0]
   * Object holding the parameters of the cell.
   *
   * @param { number } [param0.maxColumnWidth]
   * Wrap cell content to this width. Fall back to global wordwrap value if undefined.
   */
  openTableCell({ maxColumnWidth: t = void 0 } = {}) {
    if (!(this._stackItem instanceof rt))
      throw new Error("Can't add a table cell to something that is not a table row! Check the formatter.");
    this._stackItem = new J(this.options, this._stackItem, t);
  }
  /**
   * Finalize currently built table cell and add it to parent table row's cells.
   *
   * @param { object } [param0]
   * Object holding the parameters of the cell.
   *
   * @param { number } [param0.colspan] How many columns this cell should occupy.
   * @param { number } [param0.rowspan] How many rows this cell should occupy.
   */
  closeTableCell({ colspan: t = 1, rowspan: A = 1 } = {}) {
    const n = this._popStackItem(), i = kt(Y(n), `
`);
    n.next.cells.push({ colspan: t, rowspan: A, text: i });
  }
  /**
   * Finalize currently built table row and add it to parent table's rows.
   */
  closeTableRow() {
    const t = this._popStackItem();
    t.next.rows.push(t.cells);
  }
  /**
   * Finalize currently built table and add the rendered text to the parent block.
   *
   * @param { object } param0
   * Object holding the parameters of the table.
   *
   * @param { TablePrinter } param0.tableToString
   * A function to convert a table of stringified cells into a complete table.
   *
   * @param { number } [param0.leadingLineBreaks]
   * This table should have at least this number of line breaks to separate if from any preceding block.
   *
   * @param { number } [param0.trailingLineBreaks]
   * This table should have at least this number of line breaks to separate it from any following block.
   */
  closeTable({ tableToString: t, leadingLineBreaks: A = 2, trailingLineBreaks: n = 2 }) {
    const i = this._popStackItem(), s = t(i.rows);
    s && ne(this._stackItem, s, A, n);
  }
  /**
   * Return the rendered text content of this builder.
   *
   * @returns { string }
   */
  toString() {
    return Y(this._stackItem.getRoot());
  }
}
function Y(e) {
  if (!(e instanceof E || e instanceof L || e instanceof J))
    throw new Error("Only blocks, list items and table cells can be requested for text contents.");
  return e.inlineTextBuilder.isEmpty() ? e.rawText : e.rawText + e.inlineTextBuilder.toString();
}
function ne(e, t, A, n) {
  if (!(e instanceof E || e instanceof L || e instanceof J))
    throw new Error("Only blocks, list items and table cells can contain text.");
  const i = Y(e), s = Math.max(e.stashedLineBreaks, A);
  e.inlineTextBuilder.clear(), i ? e.rawText = i + `
`.repeat(s) + t : (e.rawText = t, e.leadingLineBreaks = s), e.stashedLineBreaks = n;
}
function Qt(e, t) {
  return t ? Qt(t.transform(e), t.next) : e;
}
function Ai(e = {}) {
  const t = e.selectors.filter((r) => !r.format);
  if (t.length)
    throw new Error(
      "Following selectors have no specified format: " + t.map((r) => `\`${r.selector}\``).join(", ")
    );
  const A = new ve(
    e.selectors.map((r) => [r.selector, r])
  ).build(Te);
  typeof e.encodeCharacters != "function" && (e.encodeCharacters = ri(e.encodeCharacters));
  const n = new ve(
    e.baseElements.selectors.map((r, a) => [r, a + 1])
  ).build(Te);
  function i(r) {
    return ii(r, e, n);
  }
  const s = Ye(
    e.limits.maxDepth,
    si,
    function(r, a) {
      a.addInline(e.limits.ellipsis || "");
    }
  );
  return function(r, a = void 0) {
    return ni(r, a, e, A, i, s);
  };
}
function ni(e, t, A, n, i, s) {
  const r = A.limits.maxInputLength;
  r && e && e.length > r && (console.warn(
    `Input length ${e.length} is above allowed limit of ${r}. Truncating without ellipsis.`
  ), e = e.substring(0, r));
  const a = Fn(e, { decodeEntities: A.decodeEntities }), o = i(a.children), l = new ti(A, n, t);
  return s(o, l), l.toString();
}
function ii(e, t, A) {
  const n = [];
  function i(r, a) {
    a = a.slice(0, t.limits.maxChildNodes);
    for (const o of a) {
      if (o.type !== "tag")
        continue;
      const l = A.pick1(o);
      if (l > 0 ? n.push({ selectorIndex: l, element: o }) : o.children && r(o.children), n.length >= t.limits.maxBaseElements)
        return;
    }
  }
  return Ye(
    t.limits.maxDepth,
    i
  )(e), t.baseElements.orderBy !== "occurrence" && n.sort((r, a) => r.selectorIndex - a.selectorIndex), t.baseElements.returnDomByDefault && n.length === 0 ? e : n.map((r) => r.element);
}
function si(e, t, A) {
  if (!t)
    return;
  const n = A.options;
  t.length > n.limits.maxChildNodes && (t = t.slice(0, n.limits.maxChildNodes), t.push({
    data: n.limits.ellipsis,
    type: "text"
  }));
  for (const s of t)
    switch (s.type) {
      case "text": {
        A.addInline(s.data);
        break;
      }
      case "tag": {
        const r = A.picker.pick1(s), a = n.formatters[r.format];
        a(s, e, A, r.options || {});
        break;
      }
    }
}
function ri(e) {
  if (!e || Object.keys(e).length === 0)
    return;
  const t = Object.entries(e).filter(([, s]) => s !== !1), A = new RegExp(
    t.map(([s]) => `(${_n([...s][0])})`).join("|"),
    "g"
  ), n = t.map(([, s]) => s), i = (s, ...r) => n[r.findIndex((a) => a)];
  return (s) => s.replace(A, i);
}
function ai(e, t, A, n) {
}
function oi(e, t, A, n) {
  A.addLiteral(n.string || "");
}
function ci(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks || 2 }), A.addLiteral(n.string || ""), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function li(e, t, A, n) {
  t(e.children, A);
}
function hi(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks || 2 }), t(e.children, A), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function Dt(e) {
  const t = e.attribs && e.attribs.length ? " " + Object.entries(e.attribs).map(([A, n]) => n === "" ? A : `${A}=${n.replace(/"/g, "&quot;")}`).join(" ") : "";
  return `<${e.name}${t}>`;
}
function Et(e) {
  return `</${e.name}>`;
}
function gi(e, t, A, n) {
  A.startNoWrap(), A.addLiteral(Dt(e)), A.stopNoWrap(), t(e.children, A), A.startNoWrap(), A.addLiteral(Et(e)), A.stopNoWrap();
}
function ui(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks || 2 }), A.startNoWrap(), A.addLiteral(Dt(e)), A.stopNoWrap(), t(e.children, A), A.startNoWrap(), A.addLiteral(Et(e)), A.stopNoWrap(), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function di(e, t, A, n) {
  A.startNoWrap(), A.addLiteral(
    ot(e, { decodeEntities: A.options.decodeEntities })
  ), A.stopNoWrap();
}
function fi(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks || 2 }), A.startNoWrap(), A.addLiteral(
    ot(e, { decodeEntities: A.options.decodeEntities })
  ), A.stopNoWrap(), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function mi(e, t, A, n) {
  A.addLiteral(n.prefix || ""), t(e.children, A), A.addLiteral(n.suffix || "");
}
var pi = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  block: hi,
  blockHtml: fi,
  blockString: ci,
  blockTag: ui,
  inline: li,
  inlineHtml: di,
  inlineString: oi,
  inlineSurround: mi,
  inlineTag: gi,
  skip: ai
});
const St = (e) => {
  const t = e[e.length - 1];
  return Array.isArray(t) ? [...t] : [];
}, Ii = yt({
  filterValues: !1,
  mergeArrays: St
}), Bi = yt({
  filterValues: !1,
  mergeArrays: (e, t, A) => {
    const n = A?.keyPath ? A.keyPath : [];
    return n.length === 1 && n[0] === "selectors" ? e.flatMap((s) => s) : St(e);
  },
  metaDataUpdater: (e, t) => e === void 0 ? t.key === void 0 ? { keyPath: [] } : { keyPath: [t.key] } : t.key === void 0 ? e : { keyPath: [...e.keyPath, t.key] }
});
function Wt(e, t) {
  const A = /* @__PURE__ */ new Map();
  for (let n = e.length; n-- > 0; ) {
    const i = e[n], s = t(i);
    A.set(
      s,
      A.has(s) ? Ii(i, A.get(s)) : i
    );
  }
  return [...A.values()].reverse();
}
function Ci({
  defaultOptions: e,
  userOptions: t = {},
  genericFormatters: A,
  packageFormatters: n,
  handleMergedOptions: i
}) {
  const s = Bi(e, t);
  return s.formatters = Object.assign({}, A, n, s.formatters), s.selectors = Wt(s.selectors, (r) => r.selector), i && i(s), s;
}
function ae(e, t) {
  return e[t] || (e[t] = []), e[t];
}
function wi(e, t = 0) {
  for (; e[t]; )
    t++;
  return t;
}
function bi(e, t) {
  for (let A = 0; A < t; A++) {
    const n = ae(e, A);
    for (let i = 0; i < A; i++) {
      const s = ae(e, i);
      if (n[i] || s[A]) {
        const r = n[i];
        n[i] = s[A], s[A] = r;
      }
    }
  }
}
function yi(e, t, A, n) {
  for (let i = 0; i < e.rowspan; i++) {
    const s = ae(t, A + i);
    for (let r = 0; r < e.colspan; r++)
      s[n + r] = e;
  }
}
function Ce(e, t) {
  return e[t] === void 0 && (e[t] = t === 0 ? 0 : 1 + Ce(e, t - 1)), e[t];
}
function at(e, t, A, n) {
  e[t + A] = Math.max(
    Ce(e, t + A),
    Ce(e, t) + n
  );
}
function ki(e, t, A) {
  const n = [];
  let i = 0;
  const s = e.length, r = [0];
  for (let l = 0; l < s; l++) {
    const h = ae(n, l), u = e[l];
    let p = 0;
    for (let B = 0; B < u.length; B++) {
      const m = u[B];
      p = wi(h, p), yi(m, n, l, p), p += m.colspan, m.lines = m.text.split(`
`);
      const D = m.lines.length;
      at(r, l, m.rowspan, D + t);
    }
    i = h.length > i ? h.length : i;
  }
  bi(n, s > i ? s : i);
  const a = [], o = [0];
  for (let l = 0; l < i; l++) {
    let h = 0, u;
    const p = Math.min(s, n[l].length);
    for (; h < p; )
      if (u = n[l][h], u) {
        if (!u.rendered) {
          let B = 0;
          for (let m = 0; m < u.lines.length; m++) {
            const D = u.lines[m], j = r[h] + m;
            a[j] = (a[j] || "").padEnd(o[l]) + D, B = D.length > B ? D.length : B;
          }
          at(o, l, u.colspan, B + A), u.rendered = !0;
        }
        h += u.rowspan;
      } else {
        const B = r[h];
        a[B] = a[B] || "", h++;
      }
  }
  return a.join(`
`);
}
function xi(e, t, A, n) {
  A.addLineBreak();
}
function Qi(e, t, A, n) {
  A.addWordBreakOpportunity();
}
function Di(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks || 2 }), A.addInline("-".repeat(n.length || A.options.wordwrap || 40)), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function Ei(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks || 2 }), t(e.children, A), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function Si(e, t, A, n) {
  A.openBlock({
    isPre: !0,
    leadingLineBreaks: n.leadingLineBreaks || 2
  }), t(e.children, A), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function Wi(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks || 2 }), n.uppercase !== !1 ? (A.pushWordTransform((i) => i.toUpperCase()), t(e.children, A), A.popWordTransform()) : t(e.children, A), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks || 2 });
}
function Fi(e, t, A, n) {
  A.openBlock({
    leadingLineBreaks: n.leadingLineBreaks || 2,
    reservedLineLength: 2
  }), t(e.children, A), A.closeBlock({
    trailingLineBreaks: n.trailingLineBreaks || 2,
    blockTransform: (i) => (n.trimEmptyLines !== !1 ? kt(i, `
`) : i).split(`
`).map((s) => "> " + s).join(`
`)
  });
}
function we(e, t) {
  if (!t)
    return e;
  const A = typeof t[0] == "string" ? t[0] : "[", n = typeof t[1] == "string" ? t[1] : "]";
  return A + e + n;
}
function Ft(e, t, A, n, i) {
  const s = typeof t == "function" ? t(e, n, i) : e;
  return s[0] === "/" && A ? qn(A, "/") + s : s;
}
function Ki(e, t, A, n) {
  const i = e.attribs || {}, s = i.alt ? i.alt : "", r = i.src ? Ft(i.src, n.pathRewrite, n.baseUrl, A.metadata, e) : "", a = r ? s ? s + " " + we(r, n.linkBrackets) : we(r, n.linkBrackets) : s;
  A.addInline(a, { noWordTransform: !0 });
}
function Gi(e, t, A, n) {
  function i() {
    if (n.ignoreHref || !e.attribs || !e.attribs.href)
      return "";
    let r = e.attribs.href.replace(/^mailto:/, "");
    return n.noAnchorUrl && r[0] === "#" ? "" : (r = Ft(r, n.pathRewrite, n.baseUrl, A.metadata, e), r);
  }
  const s = i();
  if (!s)
    t(e.children, A);
  else {
    let r = "";
    A.pushWordTransform(
      (o) => (o && (r += o), o)
    ), t(e.children, A), A.popWordTransform(), n.hideLinkHrefIfSameAsText && s === r || A.addInline(
      r ? " " + we(s, n.linkBrackets) : s,
      { noWordTransform: !0 }
    );
  }
}
function Kt(e, t, A, n, i) {
  const s = V(e, ["parent", "name"]) === "li";
  let r = 0;
  const a = (e.children || []).filter((o) => o.type !== "text" || !/^\s*$/.test(o.data)).map(function(o) {
    if (o.name !== "li")
      return { node: o, prefix: "" };
    const l = s ? i().trimStart() : i();
    return l.length > r && (r = l.length), { node: o, prefix: l };
  });
  if (a.length) {
    A.openList({
      interRowLineBreaks: 1,
      leadingLineBreaks: s ? 1 : n.leadingLineBreaks || 2,
      maxPrefixLength: r,
      prefixAlign: "left"
    });
    for (const { node: o, prefix: l } of a)
      A.openListItem({ prefix: l }), t([o], A), A.closeListItem();
    A.closeList({ trailingLineBreaks: s ? 1 : n.trailingLineBreaks || 2 });
  }
}
function Ni(e, t, A, n) {
  const i = n.itemPrefix || " * ";
  return Kt(e, t, A, n, () => i);
}
function Yi(e, t, A, n) {
  let i = Number(e.attribs.start || "1");
  const s = Li(e.attribs.type);
  return Kt(e, t, A, n, () => " " + s(i++) + ". ");
}
function Li(e = "1") {
  switch (e) {
    case "a":
      return (t) => tt(t, "a");
    case "A":
      return (t) => tt(t, "A");
    case "i":
      return (t) => nt(t).toLowerCase();
    case "I":
      return (t) => nt(t);
    case "1":
    default:
      return (t) => t.toString();
  }
}
function Ji(e) {
  const t = [], A = [];
  for (const n of e)
    n.startsWith(".") ? t.push(n.substring(1)) : n.startsWith("#") && A.push(n.substring(1));
  return { classes: t, ids: A };
}
function Ri(e, t) {
  if (t === !0)
    return !0;
  if (!e)
    return !1;
  const { classes: A, ids: n } = Ji(t), i = (e.class || "").split(" "), s = (e.id || "").split(" ");
  return i.some((r) => A.includes(r)) || s.some((r) => n.includes(r));
}
function Zi(e, t, A, n) {
  return Ri(e.attribs, A.options.tables) ? Gt(e, t, A, n) : Hi(e, t, A, n);
}
function Hi(e, t, A, n) {
  A.openBlock({ leadingLineBreaks: n.leadingLineBreaks }), t(e.children, A), A.closeBlock({ trailingLineBreaks: n.trailingLineBreaks });
}
function Gt(e, t, A, n) {
  A.openTable(), e.children.forEach(s), A.closeTable({
    tableToString: (r) => ki(r, n.rowSpacing ?? 0, n.colSpacing ?? 3),
    leadingLineBreaks: n.leadingLineBreaks,
    trailingLineBreaks: n.trailingLineBreaks
  });
  function i(r) {
    const a = +V(r, ["attribs", "colspan"]) || 1, o = +V(r, ["attribs", "rowspan"]) || 1;
    A.openTableCell({ maxColumnWidth: n.maxColumnWidth }), t(r.children, A), A.closeTableCell({ colspan: a, rowspan: o });
  }
  function s(r) {
    if (r.type !== "tag")
      return;
    const a = n.uppercaseHeaderCells !== !1 ? (o) => {
      A.pushWordTransform((l) => l.toUpperCase()), i(o), A.popWordTransform();
    } : i;
    switch (r.name) {
      case "thead":
      case "tbody":
      case "tfoot":
      case "center":
        r.children.forEach(s);
        return;
      case "tr": {
        A.openTableRow();
        for (const o of r.children)
          if (o.type === "tag")
            switch (o.name) {
              case "th": {
                a(o);
                break;
              }
              case "td": {
                i(o);
                break;
              }
            }
        A.closeTableRow();
        break;
      }
    }
  }
}
var Ui = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  anchor: Gi,
  blockquote: Fi,
  dataTable: Gt,
  heading: Wi,
  horizontalLine: Di,
  image: Ki,
  lineBreak: xi,
  orderedList: Yi,
  paragraph: Ei,
  pre: Si,
  table: Zi,
  unorderedList: Ni,
  wbr: Qi
});
const Mi = {
  baseElements: {
    selectors: ["body"],
    orderBy: "selectors",
    // 'selectors' | 'occurrence'
    returnDomByDefault: !0
  },
  decodeEntities: !0,
  encodeCharacters: {},
  formatters: {},
  limits: {
    ellipsis: "...",
    maxBaseElements: void 0,
    maxChildNodes: void 0,
    maxDepth: void 0,
    maxInputLength: 1 << 24
    // 16_777_216
  },
  longWordSplit: {
    forceWrapOnLimit: !1,
    wrapCharacters: []
  },
  preserveNewlines: !1,
  selectors: [
    { selector: "*", format: "inline" },
    {
      selector: "a",
      format: "anchor",
      options: {
        baseUrl: null,
        hideLinkHrefIfSameAsText: !1,
        ignoreHref: !1,
        linkBrackets: ["[", "]"],
        noAnchorUrl: !0
      }
    },
    { selector: "article", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    { selector: "aside", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    {
      selector: "blockquote",
      format: "blockquote",
      options: { leadingLineBreaks: 2, trailingLineBreaks: 2, trimEmptyLines: !0 }
    },
    { selector: "br", format: "lineBreak" },
    { selector: "div", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    { selector: "footer", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    { selector: "form", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    { selector: "h1", format: "heading", options: { leadingLineBreaks: 3, trailingLineBreaks: 2, uppercase: !0 } },
    { selector: "h2", format: "heading", options: { leadingLineBreaks: 3, trailingLineBreaks: 2, uppercase: !0 } },
    { selector: "h3", format: "heading", options: { leadingLineBreaks: 3, trailingLineBreaks: 2, uppercase: !0 } },
    { selector: "h4", format: "heading", options: { leadingLineBreaks: 2, trailingLineBreaks: 2, uppercase: !0 } },
    { selector: "h5", format: "heading", options: { leadingLineBreaks: 2, trailingLineBreaks: 2, uppercase: !0 } },
    { selector: "h6", format: "heading", options: { leadingLineBreaks: 2, trailingLineBreaks: 2, uppercase: !0 } },
    { selector: "header", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    {
      selector: "hr",
      format: "horizontalLine",
      options: { leadingLineBreaks: 2, length: void 0, trailingLineBreaks: 2 }
    },
    {
      selector: "img",
      format: "image",
      options: { baseUrl: null, linkBrackets: ["[", "]"] }
    },
    { selector: "main", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    { selector: "nav", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    {
      selector: "ol",
      format: "orderedList",
      options: { leadingLineBreaks: 2, trailingLineBreaks: 2 }
    },
    { selector: "p", format: "paragraph", options: { leadingLineBreaks: 2, trailingLineBreaks: 2 } },
    { selector: "pre", format: "pre", options: { leadingLineBreaks: 2, trailingLineBreaks: 2 } },
    { selector: "section", format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
    {
      selector: "table",
      format: "table",
      options: {
        colSpacing: 3,
        leadingLineBreaks: 2,
        maxColumnWidth: 60,
        rowSpacing: 0,
        trailingLineBreaks: 2,
        uppercaseHeaderCells: !0
      }
    },
    {
      selector: "ul",
      format: "unorderedList",
      options: { itemPrefix: " * ", leadingLineBreaks: 2, trailingLineBreaks: 2 }
    },
    { selector: "wbr", format: "wbr" }
  ],
  tables: [],
  // deprecated
  whitespaceCharacters: ` 	\r
\f​`,
  wordwrap: 80
};
function Oi(e = {}) {
  return e = Ci({
    defaultOptions: Mi,
    genericFormatters: pi,
    handleMergedOptions: vi,
    packageFormatters: Ui,
    userOptions: e
  }), Ai(e);
}
function vi(e) {
  if (e.tags) {
    const A = Object.entries(e.tags).map(
      ([n, i]) => ({ ...i, selector: n || "*" })
    );
    e.selectors.push(...A), e.selectors = Wt(e.selectors, (n) => n.selector);
  }
  function t(A, n, i) {
    const s = n.pop();
    for (const r of n) {
      let a = A[r];
      a || (a = {}, A[r] = a), A = a;
    }
    A[s] = i;
  }
  if (e.baseElement) {
    const A = e.baseElement;
    t(
      e,
      ["baseElements", "selectors"],
      Array.isArray(A) ? A : [A]
    );
  }
  e.returnDomByDefault !== void 0 && t(e, ["baseElements", "returnDomByDefault"], e.returnDomByDefault);
  for (const A of e.selectors)
    A.format === "anchor" && V(A, ["options", "noLinkBrackets"]) && t(A, ["options", "linkBrackets"], !1);
}
const Vi = Oi({
  wordwrap: !1,
  // The public entry point checks the original size. Temporary token markers
  // can expand it; never silently truncate those and lose the footer.
  limits: { maxInputLength: 0 },
  selectors: [
    ...["head", "x-head", "style", "script", "template", "svg"].map((e) => ({ selector: e, format: "skip" })),
    { selector: "a", options: { hideLinkHrefIfSameAsText: !0 } },
    { selector: "x-cta", format: "anchor", options: { hideLinkHrefIfSameAsText: !0, linkBrackets: ["[", "]"] } },
    { selector: "x-image", format: "linkedAltText" },
    ...["x-section", "x-row", "x-column", "x-paragraph", "x-heading-1", "x-heading-2", "x-heading-3", "x-heading-4", "x-heading-5", "x-heading-6"].map((e) => ({ selector: e, format: "block", options: { leadingLineBreaks: 2, trailingLineBreaks: 2 } })),
    // Acoustic system destinations look like fragment links but must survive.
    ...["#SPONECLICKOPTOUT", "#SPCUSTOMOPTOUT", "#SPCLICKTOVIEW"].map((e) => ({ selector: `a[href="${e}"]`, format: "anchor", options: { noAnchorUrl: !1, linkBrackets: ["[", "]"] } })),
    ...["ua-unsubscribe", "ua-list-unsubscribe", "ua-unsubscribe-page"].map((e) => ({
      selector: `a[data-${e}]`,
      format: "airshipLink",
      options: { kind: e }
    })),
    { selector: "img", format: "altText" },
    ...["h1", "h2", "h3", "h4", "h5", "h6"].map((e) => ({ selector: e, options: { uppercase: !1 } })),
    ...["table", "tr", "td", "th"].map((e) => ({ selector: e, format: "block", options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } }))
  ],
  formatters: {
    // Image URLs are not destinations. Keep meaningful alt text without adding
    // tracking pixels, embedded data or CDN addresses to the message.
    altText: (e, t, A) => A.addInline(e.attribs?.alt || ""),
    linkedAltText: (e, t, A) => {
      A.addInline(e.attribs?.alt || "");
      const n = e.attribs?.href;
      n && !n.startsWith("#") && A.addInline(` [${n}]`);
    },
    // Airship uses an HTML attribute and a distinct token in plain text.
    // https://www.airship.com/docs/guides/messaging/messages/content/email/email-unsubscribe-links/
    airshipLink: (e, t, A, n) => {
      t(e.children, A);
      const i = (e.attribs?.href || "").trim().replaceAll('"', "%22");
      A.addInline(` [[${n.kind}${i ? ` href="${i}"` : ""}]]`);
    }
  }
}), Ti = { "{{{": "}}}", "{{": "}}", "{%": "%}", "<%": "%>", "%%[": "]%%", "%%": "%%", "*|": "|*", "<<": ">>", "{": "}" };
function Xi(e) {
  let t;
  do
    t = "EMLPLAINTEXT" + Yt().replaceAll("-", "") + "TOKEN";
  while (e.includes(t));
  const A = /\{\{\{|\{\{|\{%|<%|%%\[|%%|\*\||<<|\{(?=[$A-Za-z_])/g, n = [], i = [], s = /* @__PURE__ */ new Set();
  let r = 0;
  for (let a; a = A.exec(e); ) {
    const o = Ti[a[0]];
    if (s.has(o)) continue;
    const l = e.indexOf(o, A.lastIndex);
    if (l < 0) {
      s.add(o);
      continue;
    }
    if (n.length >= 1e4) throw Object.assign(new Error("The email has too many personalization expressions to generate plain text."), { status: 422, code: "ESP_TEXT_TOO_COMPLEX", outcome: "not_sent" });
    i.push(e.slice(r, a.index), `${t}${n.length}END`), r = l + o.length, n.push(e.slice(a.index, r)), A.lastIndex = r;
  }
  return i.push(e.slice(r)), {
    html: i.join(""),
    restore: (a) => a.replace(new RegExp(`${t}(\\d+)END`, "g"), (o, l) => n[Number(l)])
  };
}
function qi(e) {
  const t = String(e ?? "");
  if (t.length > 16777216) throw Object.assign(new Error("The email is too large to generate its plain-text version."), { status: 413, code: "ESP_TEXT_TOO_LARGE", outcome: "not_sent" });
  const A = Xi(t);
  return A.restore(Vi(A.html)).trim();
}
export {
  qi as plainTextOf
};
