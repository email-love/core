/**
 * Imported MJML with no button left that can't be used: an inner-padding of nothing, from a Figma frame or an AI's answer, in a box
 * sized some other way. Only what's written on a button changes; one with no inner-padding takes the design system's.
 */
import { leastButtonSides, usableButtonPadding, usableReadButton } from './edsButtonStyles.mjs'

const px = value => { const m = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(String(value ?? '')); return m ? Number(m[1]) : null }
const attribute = (attributes, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(attributes)?.[1]
const lineOf = (value, size) => {
  const text = String(value ?? '').trim()
  if (/%$/.test(text)) return parseFloat(text) / 100 * size
  if (/^\d+(\.\d+)?$/.test(text) && Number(text) < 5) return Number(text) * size
  return px(text)
}
const labelLength = content => content.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().length

export function usableButtons(mjml) {
  return String(mjml ?? '').replace(/<mj-button\b([^>]*)>([\s\S]*?)<\/mj-button>/g, (full, attributes, content) => {
    const written = attribute(attributes, 'inner-padding')
    if (written == null) return full
    const sides = written.trim().split(/\s+/).map(px)
    // A merge tag or a token isn't a number to read.
    if (!sides.length || sides.length > 4 || sides.some(side => side == null)) return full
    const [top, right = top, bottom = top, left = right] = sides
    const size = px(attribute(attributes, 'font-size')) || 16, lineHeight = lineOf(attribute(attributes, 'line-height'), size) || null
    const height = px(attribute(attributes, 'height')), width = px(attribute(attributes, 'width'))
    const href = attribute(attributes, 'href') || null
    const y = Math.min(top, bottom), x = Math.min(left, right)
    // A height on the button makes it that tall whatever its padding says; a width in pixels sets its sides. A pill with no link is a
    // label and keeps its sides; a button's are never under leastButtonSides (shared/edsButtonStyles.mjs).
    const label = !href && top + bottom > 0
    if ((height >= 44 || y * 2 + (lineHeight || size * 1.2) >= 44 || label) && (width > 0 || x >= (label ? 6 : leastButtonSides(y)))) return full
    const next = usableReadButton({ y, x, size, lineHeight, href, chars: labelLength(content), ...(height ? { height } : {}), ...(width ? { width } : {}) })
    const out = `${height >= 44 ? top : Math.max(top, next.y)}px ${width > 0 ? right : Math.max(right, next.x)}px ${height >= 44 ? bottom : Math.max(bottom, next.y)}px ${width > 0 ? left : Math.max(left, next.x)}px`
    return `<mj-button${attributes.replace(/\sinner-padding="[^"]*"/, () => ` inner-padding="${out}"`)}>${content}</mj-button>`
  })
}

/** The design system's button read from imported MJML, tappable like its buttons. */
export function usableButtonTokens(button) {
  const { y, x } = usableButtonPadding({ y: button.padding_y, x: button.padding_x, size: button.font_size })
  return { ...button, padding_y: y, padding_x: x }
}
