import client, { USE_MOCK, toPage } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 관리자 전용 API ──

// 전체 회원 조회
// page, size : 페이지네이션 관련 데이터, 페이지 번호와 한 페이지에서 표현된 데이터의 양
// keyword : 검색할 키워드 변수 
// userState : 회원 상태값 -> 활동, 정지, 탈퇴 
// sort : 정렬 기준 값
// order : 정렬순 -> 오름차순, 내림차순 
export async function getAllUser({ page = 1, size = 10, keyword, state, sort, order } = {}) {
    const res = await client.get('/admin/users', {
        params: { page, size, keyword, state, sort, order },
    });

    return toPage(res);
}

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