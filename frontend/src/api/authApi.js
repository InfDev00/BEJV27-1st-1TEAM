import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 인증 관련 API ──
// 컴포넌트는 axios 를 직접 쓰지 않고 이 함수들만 호출
// → URL 이 바뀌어도 이 파일만 고치면 됨
// URL 은 API 명세서에 맞춤 / 요청 · 응답 데이터 모양은 명세서에 없어서 ❓

/**
 * 로그인 → 명세서 : POST /api/auth/login
 * @param {{ email: string, password: string }} body
 * @returns {Promise<{ token: string, user: { id: number, email: string, nickname: string, role: 'USER' | 'ADMIN', state: string, exp: number, money: number } }>}
 * 실패 : 401 이메일·비밀번호 불일치 / 403 블락된 계정
 */
export async function login(body) {
  if (USE_MOCK) return mockServer.login(body)
  const res = await client.post('/auth/login', body)
  return res.data.data // 서버 응답 { message, data } 에서 data 꺼내기
}
