const PALETTE = ['#18A0FB', '#9747FF', '#F24E1E', '#0FA958', '#F59E0B', '#E1306C', '#0EA5E9', '#6366F1']

export function initials(name) {
  const words = String(name || '?').trim().split(/\s+/).filter(Boolean)
  return ((words[0]?.[0] || '?') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase()
}

export function avatarColor(name) {
  let hash = 0
  for (const char of String(name || '')) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return PALETTE[hash % PALETTE.length]
}

export function timeAgo(value, now = Date.now()) {
  const then = new Date(value).getTime()
  if (!Number.isFinite(then)) return ''
  const seconds = Math.max(0, Math.round((now - then) / 1000))
  if (seconds < 45) return 'a few seconds ago'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return minutes === 1 ? 'a minute ago' : `${minutes} minutes ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return hours === 1 ? 'an hour ago' : `${hours} hours ago`
  const days = Math.round(hours / 24)
  if (days < 7) return days === 1 ? 'yesterday' : `${days} days ago`
  return new Date(then).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** Unresolved commenters per block, for avatars pinned on the canvas. */
export function commentPeopleByBlock(comments = []) {
  const byId = new Map(comments.map(comment => [comment.id, comment]))
  const marks = {}
  for (const comment of comments) {
    const thread = comment.parent_id ? byId.get(comment.parent_id) : comment
    if (!thread?.block_id || thread.resolved) continue
    const people = marks[thread.block_id] ||= []
    if (!people.some(person => person.name === comment.author_name)) people.push({ name: comment.author_name, initials: initials(comment.author_name), color: avatarColor(comment.author_name) })
  }
  return marks
}
