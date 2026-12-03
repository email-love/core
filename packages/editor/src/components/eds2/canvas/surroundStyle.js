/** The canvas's CSS custom properties for a surround (canvas.css reads them under .has-surround / .has-dark-surround). */
export function surroundStyle(surround) {
  if (!surround) return undefined
  return {
    '--cc-surround': surround.color, '--cc-ink': surround.ink, '--cc-ink-soft': surround.soft,
    ...(surround.dark ? { '--cc-dark-surround': surround.dark.color, '--cc-dark-ink': surround.dark.ink, '--cc-dark-ink-soft': surround.dark.soft } : {}),
  }
}
