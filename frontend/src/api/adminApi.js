import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 관리자 전용 API ──
// 실제 백엔드 모드의 URL 은 API 명세서에 맞춤, 응답 데이터 모양은 명세서에 없어서 ❓

// 응답이 배열로 오든 { items, total } 로 오든 화면이 같은 모양으로 쓰게 맞춤
const toPage = (data) => (Array.isArray(data) ? { items: data, total: data.length } : data)

/**
 * (관리자) 회원이 작성한 질문 목록 → 최신순
 *   명세서 : GET /api/admin/users/:id/questions?page= (인증 필요)
 * @param {number} userId 회원 번호
 * @param {{ page?: number, size?: number }} params
 * @returns {Promise<{ items: Array<{ questionId: number, title: string, category: string,
 *   createdAt: string, answerCount: number, likeCount: number, viewCount: number, solved: boolean }>,
 *   total: number }>}
 */
export async function getUserQuestions(userId, params) {
  if (USE_MOCK) return mockServer.getUserQuestions(userId, params)
  const res = await client.get(`/admin/users/${userId}/questions`, { params })
  return toPage(res.data)
}

/**
 * (관리자) 회원이 작성한 답변 목록 → 최신순
 *   명세서 : GET /api/admin/users/:id/answers?page= (인증 필요)
 * @returns {Promise<{ items: Array<{ answerId: number, questionId: number, questionTitle: string,
 *   content: string, accepted: boolean, createdAt: string }>, total: number }>}
 */
export async function getUserAnswers(userId, params) {
  if (USE_MOCK) return mockServer.getUserAnswers(userId, params)
  const res = await client.get(`/admin/users/${userId}/answers`, { params })
  return toPage(res.data)
}
