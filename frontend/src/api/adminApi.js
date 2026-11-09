import client, { USE_MOCK, toPage } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 관리자 전용 API ──

// 회원이 작성한 질문 목록
export async function getUserQuestions(userId, params) {
  if (USE_MOCK) return mockServer.getUserQuestions(userId, params)
  const res = await client.get(`/admin/users/${userId}/questions`, { params })
  return toPage(res)
}

// 회원이 작성한 답변 목록
export async function getUserAnswers(userId, params) {
  if (USE_MOCK) return mockServer.getUserAnswers(userId, params)
  const res = await client.get(`/admin/users/${userId}/answers`, { params })
  return toPage(res)
}

// 회원 차단 (화면은 아직 없음)
export async function blockUser(userId, body) {
  const res = await client.patch(`/admin/users/${userId}/block`, body)
  return res.data.data
}

// 회원 차단 해제 (화면은 아직 없음)
export async function unblockUser(userId) {
  const res = await client.patch(`/admin/users/${userId}/unblock`)
  return res.data.data
}