import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 질문 · 답변 API ──

// 질문 목록 조회 (BE 응답을 { items, total, page, size } 로 변환)
export async function getQuestions(params) {
  if (USE_MOCK) return mockServer.getQuestions(params)
  const res = await client.get('/questions', { params })
  const { data, pagination } = res.data
  return { items: data, total: pagination.totalCount, page: pagination.page, size: pagination.size }
}

// 질문 등록
export async function createQuestion(payload) {
  if (USE_MOCK) return mockServer.createQuestion(payload)
  const res = await client.post('/questions', payload)
  return res.data.data
}

// 질문 수정
export async function updateQuestion(questionId, payload) {
  const res = await client.patch(`/questions/${questionId}`, payload)
  return res.data.data
}

// 질문 삭제
export async function deleteQuestion(questionId) {
  const res = await client.delete(`/questions/${questionId}`)
  return res.data.data
}

// 질문 상세 조회 (질문 + 답변 목록)
export async function getQuestion(questionId) {
  if (USE_MOCK) return mockServer.getQuestion(questionId)
  const detail = (await client.get(`/questions/${questionId}`)).data
  if (Array.isArray(detail.answers)) return detail
  const answerRes = await client.get(`/questions/${questionId}/answers`)
  const answers = Array.isArray(answerRes.data) ? answerRes.data : answerRes.data?.items ?? []
  return { ...detail, answers }
}

// 답변 등록
export async function createAnswer(questionId, content) {
  if (USE_MOCK) return mockServer.createAnswer(questionId, { content })
  const res = await client.post(`/questions/${questionId}/answers`, { content })
  return res.data.data
}

// 답변 수정 (화면은 아직 없음)
export async function updateAnswer(questionId, answerId, content) {
  const res = await client.patch(`/questions/${questionId}/answers/${answerId}`, { content })
  return res.data.data
}

// 답변 삭제
export async function deleteAnswer(questionId, answerId) {
  const res = await client.delete(`/questions/${questionId}/answers/${answerId}`)
  return res.data.data
}

// 답변 채택
export async function acceptAnswer(questionId, answerId) {
  if (USE_MOCK) return mockServer.acceptAnswer(questionId, answerId)
  const res = await client.patch(`/questions/${questionId}/answers/${answerId}/accept`)
  return res.data.data
}

// 좋아요 / 좋아요 취소
export async function toggleLike(questionId, current) {
  if (USE_MOCK) return mockServer.toggleLike(questionId)
  const res = current.liked
    ? await client.delete(`/questions/${questionId}/likes`)
    : await client.post(`/questions/${questionId}/likes`)
  return {
    liked: res.data?.liked ?? !current.liked,
    likeCount: res.data?.likeCount ?? current.likeCount + (current.liked ? -1 : 1),
  }
}

// (관리자) MVP 선정
export async function toggleMvp(questionId, currentMvp) {
  if (USE_MOCK) return mockServer.toggleMvp(questionId)
  const res = await client.post(`/admin/questions/${questionId}/mvp`)
  return { mvp: res.data?.data?.mvp ?? !currentMvp }
}