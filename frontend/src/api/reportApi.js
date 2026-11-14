import client, { USE_MOCK, toPage } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 신고 API ──
// 흐름 : 질문 상세에서 신고 접수 → 관리자 '신고 관리'에서 목록 조회 · 처리 완료

// BE 신고 → 화면용 신고 (필드 이름 · isSolved → status · type → targetType 소문자)
export function toReport(r) {
    const targetType = String(r.type).toLowerCase()
    return {
        ...r,
        reportId: r.id,
        targetType,
        targetTitle: r.targetContent,
        reporterId: r.reportUserId,
        reporterNickname: r.reportUserName,
        reportedNickname: r.reportedUserName,
        reason: r.reason ?? '',
        status: r.isSolved ? 'done' : 'processing',
        questionId: r.questionId ?? (targetType === 'question' ? r.targetId : null),
    }
}

// 신고 접수 (BE 는 targetType 을 대문자로 받음 : 'QUESTION' | 'ANSWER')
export async function createReport(body) {
    if (USE_MOCK) return mockServer.createReport(body)
    const res = await client.post('/reports', { ...body, targetType: body.targetType.toUpperCase() })
    return res.data.data
}

// (관리자) 신고 목록 조회 (status : 'all' 전체 · 'processing' 미해결 · 'done' 해결 → BE 쿼리 solved 로 변환)
export async function getReports({ status = 'all', ...params } = {}) {
    if (USE_MOCK) return mockServer.getReports({ status, ...params })
    const solved = status === 'all' ? undefined : status === 'done' ? 1 : 0
    const res = await client.get('/admin/reports', { params: { ...params, solved } })
    const page = toPage(res)
    return { ...page, items: page.items.map(toReport) }
}

// (관리자) 신고 처리 완료 (완료 후 되돌리기 없음)
export async function solveReport(reportId) {
    if (USE_MOCK) return mockServer.solveReport(reportId)
    const res = await client.patch(`/admin/reports/${reportId}/solve`)
    return res.data.data
}