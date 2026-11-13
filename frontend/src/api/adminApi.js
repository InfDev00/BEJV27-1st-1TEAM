import client, { USE_MOCK, toPage } from './client'
import { mockServer } from '../mocks/mockServer'
import { PAGE, PAGE_SIZE } from '../constants'
import { toAnswer } from './questionApi'

// ── 관리자 전용 API ──

// 전체 회원 조회
export async function getAllUser({ page = PAGE, size = PAGE_SIZE, keyword, state } = {}) {
    const res = await client.get('/admin/users', {
        params: { page, size, keyword, state },
    });

    return toPage(res);
}

// 회원이 작성한 질문 목록
export async function getUserQuestions(userId, params) {
    if (USE_MOCK) return mockServer.getUserQuestions(userId, params)
    const res = await client.get(`/admin/users/${userId}/questions`, { params })
    return toPage(res)
}

// 회원이 작성한 답변 목록 (BE 답변 → 화면용 답변 : isAccepted → accepted 등)
export async function getUserAnswers(userId, params) {
    if (USE_MOCK) return mockServer.getUserAnswers(userId, params)
    const res = await client.get(`/admin/users/${userId}/answers`, { params })
    const page = toPage(res)
    return { ...page, items: page.items.map(toAnswer) }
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