import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 질문 관련 API ──
// 실제 백엔드 모드의 URL · HTTP 메서드는 API 명세서에 맞춤 (baseURL 이 /api 이므로 명세서의 /api/... 에서 /api 를 뺀 부분)
// 요청 · 응답 데이터 모양은 명세서에 없어서 아직 ❓ (아래 주석의 모양을 가정)

/**
 * 질문 목록
 * 명세서 : GET /api/questions?page=&size=&sort=&category=&tag=&keyword=&mvp=
 * ❓ status(해결 상태 필터)는 명세서에 없음 → 백엔드가 받을 수 있게 요청하거나 화면에서 제거 필요
 * @param {{ page?: number, size?: number, sort?: 'latest'|'oldest'|'likes',
 *           status?: 'all'|'unsolved'|'solved', keyword?: string, category?: string,
 *           mvp?: boolean }} params
 * @returns {Promise<{ items: Array, total: number, page: number, size: number }>}
 */
export async function getQuestions(params) {
  if (USE_MOCK) return mockServer.getQuestions(params)
  const res = await client.get('/questions', { params })
  return res.data
}

/**
 * 질문 등록 (로그인 필요) → { questionId }
 *   명세서 : POST /api/questions (인증 필요)
 * @param {{ type: 'body'|'etc', title: string, content: string, category: string,
 *           bodyParts: string[], exercises: string[] }} payload
 *   type 'body' = 부위별 운동 : category 는 선택한 첫 부위, bodyParts · exercises(운동 기구 이름) 사용
 *   type 'etc'  = 기타(유산소 · 식단) : category 는 '기타 (유산소 · 식단)', bodyParts · exercises 는 빈 배열
 * 실패 : 400 (제목 · 내용 · 부위 누락) / 401 (로그인 필요)
 */
export async function createQuestion(payload) {
  if (USE_MOCK) return mockServer.createQuestion(payload)
  const res = await client.post('/questions', payload)
  return res.data
}

/**
 * 질문 수정 (작성자 본인 또는 관리자) → 명세서 : PUT /api/questions/:id (인증 필요)
 * 보내는 데이터는 질문 등록(createQuestion)과 같은 모양 (수정한 전체 내용)
 * ※ 연습용 서버(mock)를 거치지 않고 항상 실제 백엔드 API 를 호출함
 *   → 백엔드가 꺼져 있거나 VITE_USE_MOCK=true 로 개발 중이면 수정 저장은 실패(에러 알림)함
 * 실패 : 401 (로그인 필요) / 403 (작성자 아님) / 404 (없는 질문)
 * @param {number|string} questionId
 * @param {{ type: 'body'|'etc', title: string, content: string, category: string,
 *           bodyParts: string[], exercises: string[] }} payload
 */
export async function updateQuestion(questionId, payload) {
  const res = await client.put(`/questions/${questionId}`, payload)
  return res.data
}

/**
 * 질문 삭제 (작성자 본인 또는 관리자) → 명세서 : DELETE /api/questions/:id (인증 필요)
 * ※ 연습용 서버(mock)를 거치지 않고 항상 실제 백엔드 API 를 호출함
 *   → 백엔드가 꺼져 있거나 VITE_USE_MOCK=true 로 개발 중이면 삭제는 실패(에러 알림)함
 */
export async function deleteQuestion(questionId) {
  const res = await client.delete(`/questions/${questionId}`)
  return res.data
}

/**
 * 질문 상세 (질문 + 작성자 + 답변 목록)
 * 명세서 : 질문 상세 GET /api/questions/:id + 답변 목록 GET /api/questions/:id/answers?sort= (둘 다 인증 불필요)
 *   → 상세 응답에 answers 가 이미 들어 있으면 그대로 쓰고, 없으면 답변 목록 API 를 한 번 더 불러서 합침
 * 조회수는 백엔드가 이 요청을 받을 때 올림 → 프론트는 응답의 viewCount 를 그대로 보여주기만 하면 됨
 * @returns {Promise<{ questionId: number, title: string, content: string, category: string,
 *   bodyParts: string[], exercises: string[], authorId: number, nickname: string, level: number,
 *   createdAt: string, viewCount: number, likeCount: number, liked: boolean, mvp: boolean, solved: boolean,
 *   answers: Array<{ answerId: number, authorId: number, nickname: string, level: number,
 *                    content: string, accepted: boolean, createdAt: string }> }>}
 */
export async function getQuestion(questionId) {
  if (USE_MOCK) return mockServer.getQuestion(questionId)
  const detail = (await client.get(`/questions/${questionId}`)).data
  if (Array.isArray(detail.answers)) return detail
  const answerRes = await client.get(`/questions/${questionId}/answers`)
  const answers = Array.isArray(answerRes.data) ? answerRes.data : answerRes.data?.items ?? []
  return { ...detail, answers }
}

/** 답변 등록 (로그인 필요) → { answerId }  명세서 : POST /api/questions/:id/answers (인증 필요) */
export async function createAnswer(questionId, content) {
  if (USE_MOCK) return mockServer.createAnswer(questionId, { content })
  const res = await client.post(`/questions/${questionId}/answers`, { content })
  return res.data
}

/**
 * 답변 삭제 (작성자 본인 또는 관리자, 채택된 답변은 삭제 불가) → 명세서 : DELETE /api/answers/:id (인증 필요)
 * ※ 연습용 서버(mock)를 거치지 않고 항상 실제 백엔드 API 를 호출함 (deleteQuestion 과 같음)
 */
export async function deleteAnswer(answerId) {
  const res = await client.delete(`/answers/${answerId}`)
  return res.data
}

/** 답변 채택 (이미 채택된 답변이 있으면 409) → 명세서 : PATCH /api/answers/:id/accept (인증 필요) */
export async function acceptAnswer(questionId, answerId) {
  if (USE_MOCK) return mockServer.acceptAnswer(questionId, answerId)
  const res = await client.patch(`/answers/${answerId}/accept`) // 실제 API 는 답변 번호만 사용
  return res.data
}

/**
 * 좋아요 켜기/끄기 (로그인 필요) → { liked, likeCount }
 * 명세서 : 좋아요 POST /api/questions/:id/likes, 좋아요 취소 DELETE /api/questions/:id/likes (인증 필요)
 *   → 지금 좋아요 상태(current.liked)를 보고 POST / DELETE 를 고름
 *   → 응답에 liked · likeCount 가 없어도 화면이 깨지지 않게 현재 값으로 계산해서 돌려줌
 * @param {{ liked: boolean, likeCount: number }} current 화면에 보이는 현재 상태
 */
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

/**
 * (관리자) MVP 선정/해제 → { mvp }
 * 명세서 : POST /api/admin/questions/:id/mvp (인증 필요)
 *   ❓ 명세서에는 '선택'만 있고 해제 API 는 없음 → 해제 방법은 백엔드와 확인 필요
 */
export async function toggleMvp(questionId, currentMvp) {
  if (USE_MOCK) return mockServer.toggleMvp(questionId)
  const res = await client.post(`/admin/questions/${questionId}/mvp`)
  return { mvp: res.data?.mvp ?? !currentMvp }
}
