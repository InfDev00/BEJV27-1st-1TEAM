import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 마이페이지 / 내 정보 관련 API ── (URL·응답 모양은 API 명세서 확정 후 맞출 것 ❓)

/** 내 프로필 조회 (닉네임·레벨·경험치·포인트·상태) → 200
 *  실제 서버에선 토큰으로 "나"를 알아내므로 userId를 안 보내도 되지만,
 *  mock은 세션이 없어서 흉내내려고 userId를 받아 직접 찾음 */
export async function getMyProfile(userId) {
  if (USE_MOCK) return mockServer.getMyProfile(userId)
  const res = await client.get('/users/me')
  return res.data
}

/** 개인정보 수정 (닉네임 등) → 200 */
export async function updateMyProfile(userId, data) {
  if (USE_MOCK) return mockServer.updateMyProfile(userId, data)
  const res = await client.patch('/users/me', data)
  return res.data
}

/** 레벨·경험치 최근 획득 내역 → 200 */
export async function getExpHistory(userId) {
  if (USE_MOCK) return mockServer.getExpHistory(userId)
  const res = await client.get('/users/me/exp-history')
  return res.data
}

/** 보유 아이템(홈짐 꾸미기) 목록 → 200 */
export async function getHousingItems() {
  if (USE_MOCK) return mockServer.getHousingItems()
  const res = await client.get('/items')
  return res.data
}

/** 아이템 장착 → 200 */
export async function equipHousingItem(itemId) {
  if (USE_MOCK) return mockServer.equipHousingItem(itemId)
  const res = await client.post(`/items/${itemId}/equip`)
  return res.data
}

/** 활동 내역 (질문 / 답변 / 채택된 답변 / 좋아요한 질문) → 200
 *  ❓ type: 'questions' | 'answers' | 'solvedAnswers' | 'likes' — API 명세 확정 후 맞출 것 */
export async function getMyActivity(userId, type) {
  if (USE_MOCK) return mockServer.getMyActivity(userId, type)
  const res = await client.get('/users/me/activity', { params: { type } })
  return res.data
}

/** 내가 신고한 목록 → 200 */
export async function getMyReports(userId) {
  if (USE_MOCK) return mockServer.getMyReports(userId)
  const res = await client.get('/users/me/reports')
  return res.data
}

/** 회원 탈퇴 (비밀번호 재확인) → 204 / 403 비밀번호 불일치 */
export async function deleteAccount(userId, password) {
  if (USE_MOCK) return mockServer.deleteAccount(userId, password)
  const res = await client.delete('/users/me', { data: { password } })
  return res.data
}