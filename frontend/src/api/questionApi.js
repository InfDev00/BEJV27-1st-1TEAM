import { mockServer } from '../mocks/mockServer'
import client, {USE_MOCK, toPage} from './client'
import { PAGE, PAGE_SIZE } from '../constants'

// ── 질문 · 답변 API ──

// BE 질문 → 화면용 질문 (author 구조 · 옛 userId 구조 둘 다 대응)
export function toQuestion(q) {
  const author = q.author ?? {}
  return {
    ...q,
    questionId: q.id,
    authorId: author.id ?? q.userId,
    nickname: author.nickname ?? q.nickname ?? '',
    level: author.level ?? q.level ?? 1,
    profileImage: author.imgUrl ?? null,
    mvp: Boolean(q.isMVP),
    tagId: q.tagId ?? null,
    machineId: q.machineId ?? null,
    tagName: q.tagName ?? '',
    machineName: q.machineName ?? '',
    
    category: q.tagName ?? '',
    bodyParts: q.tagName ? [q.tagName] : [],
    exercises: q.machineName ? [q.machineName] : [],
    likeCount: q.likeCount ?? 0,
    liked: Boolean(q.isLiked ?? q.liked),
    answerCount: q.answerCount ?? 0,
    solved: Boolean(q.solved),
  }
}

// BE 답변 → 화면용 답변 (author 구조 · 옛 userId 구조 둘 다 대응)
export function toAnswer(a) {
  const author = a.author ?? {}
  return {
    ...a,
    answerId: a.id,
    authorId: author.id ?? a.userId,
    accepted: Boolean(a.isAccepted),
    nickname: author.nickname ?? a.nickname ?? '',
    level: author.level ?? a.level ?? 1,
    profileImage: author.imgUrl ?? null,
  }
}


// 질문 등록
export async function createQuestion(payload) {
  if (USE_MOCK) return mockServer.createQuestion(payload)
  const res = await client.post('/questions', payload)
  return toQuestion(res.data.data)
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

// 질문 목록 조회 (질문 + 답변 목록을 동시에 요청해서 합침)
export async function getQuestions(params = {}) {
    if (USE_MOCK) return mockServer.getQuestions(params)
  
    const { keyword, ...rest } = params
  
    const res = keyword?.trim()
      ? await client.get('/questions/search', {
          params: {
            ...rest,
            title: keyword.trim()
          }
        })
      : await client.get('/questions', {
          params: rest
        })
  
    const page = toPage(res)
  
    return {
      ...page,
      items: page.items.map(toQuestion)
    }
  }


// 질문 상세 조회 (질문만 · 이 요청마다 백엔드가 조회수 +1 · 해결 여부는 solved)
export async function getQuestion(questionId) {
  if (USE_MOCK) return mockServer.getQuestion(questionId)
  const res = await client.get(`/questions/${questionId}`)
  return toQuestion(res.data.data)
}

// 답변 목록 조회 (페이지 단위 · 채택된 답변이 항상 맨 앞 · 조회수를 올리지 않음)
export async function getAnswers(questionId, page = PAGE, size = PAGE_SIZE) {
  if (USE_MOCK) {
    const all = [...(await mockServer.getQuestion(questionId)).answers]
      .sort((a, b) => Number(b.accepted) - Number(a.accepted))
    return { items: all.slice((page - 1) * size, page * size), total: all.length, page, size }
  }
  const res = await client.get(`/questions/${questionId}/answers`, { params: { page, size } })
  const result = toPage(res)
  return { ...result, items: result.items.map(toAnswer) }
}


// 답변 등록
export async function createAnswer(questionId, content) {
  if (USE_MOCK) return mockServer.createAnswer(questionId, { content })
  const res = await client.post(`/questions/${questionId}/answers`, { content })
  return toAnswer(res.data.data)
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

// (관리자) MVP 선정 / 해제 (누를 때마다 바뀜)
export async function toggleMvp(questionId, currentMvp) {
  if (USE_MOCK) return mockServer.toggleMvp(questionId)
  const res = await client.patch(`/admin/questions/${questionId}/mvp`)
  return { mvp: Boolean(res.data?.data?.isMVP ?? !currentMvp) }
}

// MVP로 선정된 질문 목록 조회
export async function getMvpQuestions(page = PAGE, size = 100) {
    const res = await client.get('/questions/mvp', {
      params: { page, size },
    });
  
    const result = toPage(res);
  
    return {
      ...result,
      items: result.items.map(toQuestion),
    };
  }

export async function getTags() {
    const res = await client.get('/tags');
    return res.data.data ?? [];
}