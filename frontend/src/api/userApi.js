import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

/** 회원가입 → 201 { id } / 400 입력값 / 409 이메일·닉네임 중복 */

export async function signup(body) {
  if (USE_MOCK) return mockServer.signup(body)
  const res = await client.post('/auth/register', body)
  return res.data.data
}

/** 이메일 중복확인 → 200 사용 가능 / 409 사용 중 */
export async function checkEmail(email) {
  if (USE_MOCK) return mockServer.checkEmail(email)
  // params 로 넘기면 axios 가 ?email=... 로 붙이고 한글·특수문자 인코딩까지 해줌
  const res = await client.get('/users/check-email', { params: { email } })
  return res.data.data
}

/** 닉네임 중복확인 → 200 사용 가능 / 409 사용 중 */
export async function checkNickname(nickname) {
  if (USE_MOCK) return mockServer.checkNickname(nickname)
  const res = await client.get('/users/check-nickname', { params: { nickname } })
  return res.data.data // 서버 응답 { message, data } 에서 data 꺼내기
}
