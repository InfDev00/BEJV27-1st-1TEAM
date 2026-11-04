// 토큰·로그인 사용자 정보를 localStorage 에 저장/조회/삭제하는 곳
// 저장 방식을 바꾸고 싶을 때(sessionStorage 등) 이 파일만 고치면 됨

const TOKEN_KEY = 'bugym_token'
const USER_KEY = 'bugym_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    // 값이 깨져 있으면 없는 것으로 취급
    return null
  }
}

export function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}
