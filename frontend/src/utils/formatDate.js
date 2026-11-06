// ── 날짜 표시 도우미 ──

/**
 * "방금 전 / 10분 전 / 3시간 전 / 어제 / 2026.11.04" 형태로 바꿔줌 (질문 목록용)
 * @param {string | number | Date} value 날짜 (ISO 문자열 등)
 */
export function formatTimeAgo(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return '방금 전'
  if (minutes < 60) return `${minutes}분 전`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}시간 전`
  if (hours < 48) return '어제'

  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${yyyy}.${mm}.${dd}`
}

const pad = (n) => String(n).padStart(2, '0')

/** "2026.11.04" (질문 상세 · 답변 날짜) */
export function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
}

/** "2026.11.04 14:20" (질문 상세 작성 시각) */
export function formatDateTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${formatDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
