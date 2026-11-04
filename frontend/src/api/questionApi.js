import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 질문 관련 API ── (URL · 응답 모양은 API 명세서 확정 후 맞출 것 ❓)

/**
 * 질문 목록
 * @param {{ page?: number, size?: number, sort?: 'latest'|'oldest'|'likes',
 *           status?: 'all'|'unsolved'|'solved', keyword?: string, tag?: number, mvp?: boolean }} params
 * @returns {Promise<{ items: Array, total: number, page: number, size: number }>}
 */
export async function getQuestions(params) {
  if (USE_MOCK) return mockServer.getQuestions(params)
  const res = await client.get('/questions', { params })
  return res.data
}

/** (관리자) 질문 삭제 → 200 / 403 / 404 */
export async function deleteQuestion(questionId) {
  if (USE_MOCK) return mockServer.deleteQuestion(questionId)
  const res = await client.delete(`/questions/${questionId}`)
  return res.data
}
