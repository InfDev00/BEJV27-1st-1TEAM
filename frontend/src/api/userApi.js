import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 회원 관련 API ── (회원가입 URL 은 API 명세서에 맞춤)

/** 회원가입 → 명세서 : POST /api/auth/signup */
export async function signup(body) {
  if (USE_MOCK) return mockServer.signup(body)
  const res = await client.post('/auth/signup', body)
  return res.data
}

/** 이메일 중복확인 → ❓ 명세서에 없는 API (임시 주소) — 백엔드와 확인 필요 */
export async function checkEmail(email) {
  if (USE_MOCK) return mockServer.checkEmail(email)
  // params 로 넘기면 axios 가 ?email=... 로 붙이고 한글·특수문자 인코딩까지 해줌
  const res = await client.get('/users/check-email', { params: { email } })
  return res.data
}

/** 닉네임 중복확인 → ❓ 명세서에 없는 API (임시 주소) — 백엔드와 확인 필요 */
export async function checkNickname(nickname) {
  if (USE_MOCK) return mockServer.checkNickname(nickname)
  const res = await client.get('/users/check-nickname', { params: { nickname } })
  return res.data
}
