import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 신고 관련 API ── (URL · 응답 모양은 API 명세서 확정 후 맞출 것 ❓)
// 흐름 : 질문 상세에서 신고 접수(createReport) → 관리자 페이지 '신고 관리'에서 목록 조회(getReports) · 처리(updateReportStatus)

/**
 * 신고 접수 (로그인 필요) → { reportId }
 *   POST /reports
 * 백엔드는 targetType · targetId 로 신고 대상(질문 / 답변)과 작성자를 찾아서 함께 저장해야 함
 * 실패 : 400 (대상 · 사유 누락) / 401 (로그인 필요) / 404 (없는 대상) / 409 (같은 사람이 같은 대상을 이미 신고)
 * @param {{ targetType: 'question'|'answer', targetId: number, reason: string }} body
 */
export async function createReport(body) {
  if (USE_MOCK) return mockServer.createReport(body)
  const res = await client.post('/reports', body)
  return res.data
}

/**
 * (관리자) 신고 목록 → 최신순
 *   GET /reports?status=processing|done  (status 를 안 보내면 전체)
 *   ※ 지금 관리자 화면은 목록 전체를 받아서 화면에서 검색 · 페이지 나눔을 함 → 건수가 많아지면 서버 페이지 처리로 바꾸기 ❓
 * @returns {Promise<{ items: Array<{
 *   reportId: number, targetType: 'question'|'answer', targetId: number, questionId: number,
 *   targetTitle: string, reporterId: number|null, reporterNickname: string,
 *   reportedUserId: number, reportedNickname: string, reason: string,
 *   status: 'processing'|'done', createdAt: string }>, total: number }>}
 */
export async function getReports(params) {
  if (USE_MOCK) return mockServer.getReports(params)
  const res = await client.get('/reports', { params })
  return res.data
}

/**
 * (관리자) 신고 처리 상태 변경 → { reportId, status }
 *   PATCH /reports/:reportId  body { status }
 */
export async function updateReportStatus(reportId, status) {
  if (USE_MOCK) return mockServer.updateReportStatus(reportId, status)
  const res = await client.patch(`/reports/${reportId}`, { status })
  return res.data
}
