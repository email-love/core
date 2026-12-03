/** ESP template code in an imported email's text and links (ownEmail.js): found, never run.
 *
 *   scanTemplateCode(text, context)  the constructs in one run of text, in order: { start, end, text, kind, … }
 *     kind 'tag'    a merge tag that prints a value: {{ first_name }}, *|FNAME|*, %%FirstName%%,
 *                   [[data:firstname:""]], {$name}, ${name}, [%NAME%], %FIRSTNAME%, {% unsubscribe_url %},
 *                   %%=v(@x)=%%. asText: <%= name %>, which Builder's text can't hold as a working tag.
 *     kind 'logic'  code that decides or repeats what is shown, or prints nothing: role 'open' | 'branch' |
 *                   'close' | 'standalone', a family and name to pair them, and what it is for the person
 *                   ('condition', 'loop', 'variable', 'include', 'comment', 'code').
 *   templateContext(html)            what the whole email tells the scanner (block names that have an end tag)
 *   pairLogic(tokens)                pieces of logic for the report, and the ranges a template comment hides
 *
 * Every pattern is bounded and every closing delimiter is looked up once per run, so a hostile run
 * stays linear. A construct never crosses a block boundary: each run is scanned on its own.
 */

// Liquid, Django, Jinja and HubL tags ({% name … %}) by what they do; a name not listed prints a value
// ({% unsubscribe_url %}, {% web_view %}), unless the email also has {% endname %}, which makes it a block.
const BLOCK = new Set(['if', 'unless', 'for', 'case', 'capture', 'comment', 'raw', 'with', 'block', 'macro', 'call', 'filter', 'spaceless', 'tablerow', 'verbatim', 'autoescape', 'ifchanged', 'ifequal', 'ifnotequal'])
const BRANCH = new Set(['else', 'elsif', 'elif', 'when', 'empty'])
const STANDALONE = new Set(['assign', 'set', 'increment', 'decrement', 'cycle', 'break', 'continue', 'include', 'include_cached', 'render', 'import', 'from', 'extends', 'load', 'layout', 'abort_message', 'abort', 'connected_content', 'content_blocks', 'catalog_items', 'liquid', 'module', 'dnd_module', 'require_css', 'require_js', 'do', 'global', 'local'])
const LOOPS = new Set(['for', 'tablerow', 'each', 'list', 'items', 'foreach', 'repeat', 'rssitems', 'feeditems'])
const VARIABLES = new Set(['assign', 'set', 'capture', 'increment', 'decrement', 'cycle', 'global', 'local', 'do', 'setting'])
const INCLUDES = new Set(['include', 'include_cached', 'render', 'import', 'from', 'extends', 'load', 'layout', 'connected_content', 'content_blocks', 'catalog_items', 'module', 'dnd_module', 'require_css', 'require_js', 'parse', 'evaluate'])
const CODE = new Set(['code', 'raw', 'abort', 'abort_message', 'liquid', 'break', 'continue', 'stop', 'require_css', 'require_js'])
const what = name => name === 'comment' ? 'comment' : LOOPS.has(name) ? 'loop' : VARIABLES.has(name) ? 'variable' : INCLUDES.has(name) ? 'include' : CODE.has(name) ? 'code' : 'condition'
// FreeMarker directives (<#if>, </#if>, <#assign>) and Velocity's (#if( … ), #else, #end).
const FTL_OPEN = new Set(['if', 'list', 'switch', 'macro', 'function', 'attempt', 'compress', 'items', 'escape', 'noescape', 'autoesc', 'noautoesc', 'outputformat'])
const FTL_BRANCH = new Set(['else', 'elseif', 'case', 'default', 'recover', 'sep', 'on'])
const VTL_OPEN = new Set(['if', 'foreach', 'macro', 'define'])

const logic = (role, family, name, extra = {}) => ({ kind: 'logic', role, family, name, what: what(name), ...extra })

/** What the whole email says about its own code: which {% name %} and *|NAME:…|* have an end tag, and
 * whether it uses Velocity (#if( … )) or Zephyr ({/if}), whose bare #end and {else} mean nothing otherwise. */
export function templateContext(source) {
  const text = String(source || '')
  return {
    liquidEnds: new Set([...text.matchAll(/\{%-?\s*end([a-z_]\w{0,40})/gi)].map(m => m[1].toLowerCase())),
    mailchimpEnds: new Set([...text.matchAll(/\*\|END:([a-z]\w{0,40})\|\*/gi)].map(m => m[1].toLowerCase())),
    velocity: /#\{?(?:if|foreach|set|macro)\}?\s*\(/.test(text),
    zephyr: /\{\/(?:if|foreach)\}/.test(text),
  }
}

/** {{ … }}: Handlebars and Mustache blocks are logic; anything else prints a value. */
function braces(text) {
  let inner = text.slice(2, -2)
  if (inner.startsWith('{') && inner.endsWith('}')) inner = inner.slice(1, -1)
  inner = inner.replace(/^[~-]/, '').replace(/[~-]$/, '').trim()
  const name = (/^[#^/]\s*([\w.-]+)/.exec(inner)?.[1] || '').toLowerCase()
  if (inner.startsWith('#')) return logic('open', 'hbs', name)
  if (inner === '^' || /^else\b/i.test(inner)) return logic('branch', 'hbs', 'else')
  if (inner.startsWith('^')) return logic('open', 'hbs', name)
  if (inner.startsWith('/')) return logic('close', 'hbs', name)
  if (inner.startsWith('>')) return logic('standalone', 'hbs', 'include')
  return { kind: 'tag' }
}

/** {% name … %} by its name. */
function liquid(text, context) {
  const inner = text.slice(2, -2).replace(/^-/, '').replace(/-$/, '').trim()
  const name = (/^([a-z_]\w*)/i.exec(inner)?.[1] || '').toLowerCase()
  if (BRANCH.has(name)) return logic('branch', 'liquid', name)
  if (name.length > 3 && name.startsWith('end')) return logic('close', 'liquid', name.slice(3))
  if (BLOCK.has(name) || context.liquidEnds.has(name)) return logic('open', 'liquid', name, name === 'comment' ? { hides: true } : {})
  if (STANDALONE.has(name)) return logic('standalone', 'liquid', name)
  return name ? { kind: 'tag' } : logic('standalone', 'liquid', 'code')
}

/** *|…|*: Mailchimp's conditions and feeds are logic; the rest are merge tags. */
function mailchimp(text, context) {
  const inner = text.slice(2, -2)
  const head = (/^([a-z]+):/i.exec(inner)?.[1] || '').toLowerCase()
  if (head === 'if' || head === 'ifnot') return logic('open', 'mailchimp', 'if')
  if (head === 'elseif' || head === 'else') return logic('branch', 'mailchimp', 'if')
  if (head === 'end') return logic('close', 'mailchimp', (/^end:(\w+)/i.exec(inner)?.[1] || '').toLowerCase())
  if (['interested', 'notinterested', 'rssitems', 'feeditems', 'feedblock', 'rssblock'].includes(head) || (head && context.mailchimpEnds.has(head))) return logic('open', 'mailchimp', head === 'notinterested' ? 'interested' : head)
  return { kind: 'tag' }
}

/** One AMPscript block, %%[ … ]%%: an IF … THEN or FOR … DO left open around content, its ELSE or ENDIF, or code. */
// /\/\*[\s\S]*?\*\//g → ' ', and /\bWORD\b[\s\S]*\bEND$/i, without their quadratic rescans of a block (up to 20,000
// characters) full of unclosed /* or repeated words (review v2 #11's rule for untrusted text: linear scans only).
function withoutBlockComments(code) {
  let out = '', last = 0, open = code.indexOf('/*')
  while (open !== -1) {
    const close = code.indexOf('*/', open + 2)
    if (close === -1) break
    out += code.slice(last, open) + ' '
    last = close + 2
    open = code.indexOf('/*', last)
  }
  return out + code.slice(last)
}
// A word at the start (anywhere) and another ending the code, after it: the first occurrence decides.
const wordThenEnd = (code, word, end) => {
  const first = new RegExp(`\\b${word}\\b`, 'i').exec(code)
  const last = new RegExp(`\\b${end}$`, 'i').exec(code)
  return !!first && !!last && last.index >= first.index + word.length
}
function ampscript(text) {
  const code = withoutBlockComments(text.slice(3, -3)).trim()
  if (/^ENDIF$/i.test(code)) return logic('close', 'ampscript', 'if')
  if (/^NEXT(?:\s+@\w+)?$/i.test(code)) return logic('close', 'ampscript', 'for')
  if (/^ELSE$/i.test(code) || (/^ELSEIF\b/i.test(code) && wordThenEnd(code, 'ELSEIF', 'THEN'))) return logic('branch', 'ampscript', 'if')
  if (wordThenEnd(code, 'IF', 'THEN') && !/\bENDIF\b/i.test(code)) return logic('open', 'ampscript', 'if')
  if (wordThenEnd(code, 'FOR', 'DO') && !/\bNEXT\b/i.test(code)) return logic('open', 'ampscript', 'for')
  return logic('standalone', 'ampscript', /\b(?:SET|VAR)\b/i.test(code) ? 'set' : 'code')
}

function freemarker(text) {
  const name = (/^<\/?[#@]([\w.]+)/.exec(text)?.[1] || '').toLowerCase()
  if (text[1] === '@' || text.startsWith('</@')) return logic('standalone', 'ftl', 'include')
  if (text.startsWith('</#')) return logic('close', 'ftl', name)
  if (FTL_OPEN.has(name) && !text.endsWith('/>')) return logic('open', 'ftl', name)
  if (FTL_BRANCH.has(name)) return logic('branch', 'ftl', name === 'sep' ? 'list' : 'if')
  return logic('standalone', 'ftl', ['assign', 'local', 'global', 'setting'].includes(name) ? 'set' : ['include', 'import'].includes(name) ? 'include' : 'code')
}

// Sticky (y) patterns, tried only where their first character is; every repeat is bounded.
// One nested level, as Braze's {{${first_name}}} and a raw {{{name}}} have; never {% or {# inside a tag.
const BRACES = /\{\{(?:[^{}\u0000]|\{(?![%#])[^{}\u0000]{0,200}\}){1,500}\}\}/y
const PERCENT_FIELD = /%%[A-Za-z_][\w .:-]{0,62}%%/y
const MAILCHIMP = /\*\|[A-Za-z_][^|<>\u0000]{0,200}?\|\*/y
const DOUBLE_SQUARE = /\[\[[^[\]<>\u0000]{1,200}\]\]/y
const NETCORE = /\[%[A-Za-z_]\w{0,60}%\]/y
const MAILERLITE = /\{\$[A-Za-z_][\w.]{0,60}\}/y
const DOLLAR = /\$!?\{[^{}<>\u0000]{1,200}\}/y
const FTL = /<\/?[#@][A-Za-z][\w.]{0,60}(?:\s[^<>\u0000]{0,500})?\/?>/y
const VTL_CALL = /#\{?(if|elseif|foreach|set|macro|define|parse|include|evaluate)\}?\s*\((?:[^()<>\u0000]|\([^()<>\u0000]{0,200}\)){0,300}\)/y
const VTL_WORD = /#\{?(else|end|break|stop)\}?(?![\w])/y
const ZEPHYR = /\{(?:(if|elseif|foreach)\s[^{}<>\u0000]{1,300}|(else|\/if|\/foreach))\}/y
const ACTIVECAMPAIGN = /%[A-Z][A-Z0-9_]{1,40}%/y
const sticky = (re, text, at) => { re.lastIndex = at; return re.exec(text)?.[0] ?? null }

/** The template constructs in one run of text. */
export function scanTemplateCode(text, context = templateContext(text)) {
  const tokens = []
  // A closing delimiter's next position, looked up at most once per occurrence.
  const seen = new Map()
  const closer = (close, from) => {
    const hit = seen.get(close)
    if (hit && hit.from <= from && (hit.at === -1 || hit.at >= from)) return hit.at
    const at = text.indexOf(close, from)
    seen.set(close, { from, at })
    return at
  }
  const delimited = (at, open, close, max) => {
    const end = closer(close, at + open.length)
    return end !== -1 && end + close.length - at <= max ? text.slice(at, end + close.length) : null
  }
  const starts = /[{%*[$<#]/g
  let m
  while ((m = starts.exec(text))) {
    const at = m.index
    const next = text.slice(at, at + 5)
    let found = null
    let type = null
    if (next.startsWith('{{!--')) { found = delimited(at, '{{!--', '--}}', 4000); type = found && logic('standalone', 'hbs', 'comment') }
    else if (next.startsWith('{{!')) { found = delimited(at, '{{!', '}}', 2000); type = found && logic('standalone', 'hbs', 'comment') }
    else if (next.startsWith('{{')) { found = sticky(BRACES, text, at); type = found && braces(found) }
    else if (next.startsWith('{%')) { found = delimited(at, '{%', '%}', 1500); type = found && liquid(found, context) }
    else if (next.startsWith('{#')) { found = delimited(at, '{#', '#}', 2000); type = found && logic('standalone', 'jinja', 'comment') }
    else if (next.startsWith('{$')) { found = sticky(MAILERLITE, text, at); type = found && { kind: 'tag' } }
    else if (next[0] === '{' && context.zephyr) {
      found = sticky(ZEPHYR, text, at)
      const word = found && /^\{\/?(\w+)/.exec(found)[1]
      type = !found ? null : found[1] === '/' ? logic('close', 'zephyr', word) : word === 'else' || word === 'elseif' ? logic('branch', 'zephyr', 'if') : logic('open', 'zephyr', word)
    }
    else if (next.startsWith('%%[')) { found = delimited(at, '%%[', ']%%', 20000); type = found && ampscript(found) }
    else if (next.startsWith('%%=')) { found = delimited(at, '%%=', '=%%', 2000); type = found && { kind: 'tag' } }
    else if (next.startsWith('%%')) { found = sticky(PERCENT_FIELD, text, at); if (found && /\s%%$/.test(found)) found = null; type = found && { kind: 'tag' } }
    else if (next[0] === '%') {
      found = sticky(ACTIVECAMPAIGN, text, at)
      if (found && (/[\w%]/.test(text[at - 1] || '') || /[\w%]/.test(text[at + found.length] || ''))) found = null
      type = found && { kind: 'tag' }
    }
    else if (next.startsWith('*|')) { found = sticky(MAILCHIMP, text, at); type = found && mailchimp(found, context) }
    else if (next.startsWith('[[')) { found = sticky(DOUBLE_SQUARE, text, at); type = found && { kind: 'tag' } }
    else if (next.startsWith('[%')) { found = sticky(NETCORE, text, at); type = found && { kind: 'tag' } }
    else if (next[0] === '$') { found = sticky(DOLLAR, text, at); type = found && { kind: 'tag' } }
    else if (next.startsWith('<%')) {
      found = delimited(at, '<%', '%>', 4000)
      if (found) type = found[2] === '=' ? { kind: 'tag', asText: true } : /^<%(?:#|--)/.test(found) ? logic('standalone', 'erb', 'comment')
        : logic('standalone', 'erb', /\b(?:for|foreach|while|each)\b/.test(found) ? 'for' : /\b(?:if|else|elsif|unless|switch|case)\b/.test(found) ? 'if' : 'code')
    }
    else if (next[0] === '<') { found = sticky(FTL, text, at); type = found && freemarker(found) }
    else if (next[0] === '#' && context.velocity) {
      const call = sticky(VTL_CALL, text, at)
      const word = call ? null : sticky(VTL_WORD, text, at)
      found = call || word
      const name = found ? /#\{?(\w+)/.exec(found)[1].toLowerCase() : ''
      type = !found ? null : VTL_OPEN.has(name) ? logic('open', 'velocity', name) : name === 'else' || name === 'elseif' ? logic('branch', 'velocity', 'if')
        : name === 'end' ? logic('close', 'velocity', 'end') : logic('standalone', 'velocity', name === 'set' ? 'set' : name === 'parse' || name === 'include' || name === 'evaluate' ? 'include' : 'code')
    }
    if (found && type && !found.includes('\u0000')) {
      // A tag with < or > in it can't be kept as working text: it's shown as text, like <%= … %>.
      if (type.kind === 'tag' && /[<>]/.test(found)) type = { kind: 'tag', asText: true }
      tokens.push({ start: at, end: at + found.length, text: found, ...type })
      starts.lastIndex = at + found.length
    }
  }
  return tokens
}

/** Opening, branch and closing markers paired by family and name. Returns the pieces of logic as the person
 * would count them (an if with its else and endif is one), and the ranges a template comment hides. */
export function pairLogic(tokens) {
  const pieces = []
  const hidden = []
  const stack = []
  for (const token of tokens) {
    if (token.kind !== 'logic') continue
    if (token.role === 'open') { stack.push(token); pieces.push(token); continue }
    if (token.role === 'standalone') { pieces.push(token); continue }
    // Velocity's #end closes whatever is open; the others close the nearest open block of their name.
    const index = stack.findLastIndex(open => open.family === token.family && (token.role === 'branch' || token.family === 'velocity' || open.name === token.name))
    if (index === -1) { pieces.push(token); continue }
    if (token.role === 'close') {
      const [open] = stack.splice(index)
      if (open.hides) hidden.push([open.end, token.start])
    }
  }
  return { pieces, hidden }
}
