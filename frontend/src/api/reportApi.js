import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 신고 관련 API ──
// 실제 백엔드 모드의 URL 은 API 명세서에 맞춤, 요청 · 응답 데이터 모양은 명세서에 없어서 ❓
// 흐름 : 질문 상세에서 신고 접수(createReport) → 관리자 페이지 '신고 관리'에서 목록 조회(getReports) · 처리(updateReportStatus)

/**
 * 신고 접수 (로그인 필요) → { reportId }
 *   명세서 : POST /api/reports (인증 필요)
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
 *   명세서 : GET /api/admin/reports?page=&block= (인증 필요)
 *   ❓ 명세서의 block 은 '유저 차단 여부' 같은 필터로 보이고 처리 상태(처리 중 · 완료) 필터는 없음
 *   ❓ 지금 관리자 화면은 목록 전체를 받아서 화면에서 검색 · 페이지 나눔을 함 → 서버가 page 로 나눠 주면 화면도 맞춰야 함
 * @returns {Promise<{ items: Array<{
 *   reportId: number, targetType: 'question'|'answer', targetId: number, questionId: number,
 *   targetTitle: string, reporterId: number|null, reporterNickname: string,
 *   reportedUserId: number, reportedNickname: string, reason: string,
 *   status: 'processing'|'done', createdAt: string }>, total: number }>}
 */
export async function getReports(params) {
  if (USE_MOCK) return mockServer.getReports(params)
  const res = await client.get('/admin/reports', { params })
  return res.data
}

/**
 * (관리자) 신고 처리 상태 변경 → { reportId, status }
 *   ❓ 명세서에 없는 API (처리 상태 변경) → 신고 처리를 '유저 블랙'(PATCH /api/admin/users/:id/block)으로 대신할지 백엔드와 확인 필요
 *   임시로 PATCH /admin/reports/:reportId  body { status } 로 호출
 */
export async function updateReportStatus(reportId, status) {
  if (USE_MOCK) return mockServer.updateReportStatus(reportId, status)
  const res = await client.patch(`/admin/reports/${reportId}`, { status })
  return res.data
}
