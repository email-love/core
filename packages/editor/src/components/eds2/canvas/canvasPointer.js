// The email canvas passes iframe events on on the iframe element, retaining iframe-local client
// coordinates and the source event in frameEvent. Pan deltas must always use screen CSS pixels.
export const pointerTarget = event => (event.nativeEvent?.frameEvent || event.frameEvent)?.target || event.target

export function canvasPointer(event) {
  const native = event.nativeEvent || event
  const source = native.frameEvent
  const frame = source?.target?.ownerDocument?.defaultView?.frameElement
  if (!frame) return { x: event.clientX, y: event.clientY }
  const bounds = frame.getBoundingClientRect()
  const scaleX = bounds.width / (frame.offsetWidth || bounds.width || 1)
  const scaleY = bounds.height / (frame.offsetHeight || bounds.height || 1)
  return {
    x: bounds.left + (source.clientX + (frame.clientLeft || 0)) * scaleX,
    y: bounds.top + (source.clientY + (frame.clientTop || 0)) * scaleY,
  }
}
