// ── 질문 임시 저장 (프론트엔드 전용) ──
// 서버 없이 브라우저(localStorage)에만 저장함 → 같은 브라우저 · 같은 계정에서만 불러올 수 있음
// 계정마다 따로 저장해서, 다른 계정으로 로그인했을 때 남의 임시 저장 글이 보이지 않게 함
// 나중에 백엔드에 임시 저장 API(POST · GET /api/questions/drafts)를 쓰게 되면 이 파일의 세 함수만 API 호출로 바꾸면 됨

const keyOf = (userId) => `bugym-question-draft-${userId ?? 'guest'}`

/** 임시 저장 (draft 에 savedAt 을 붙여서 저장) → 성공 여부 */
export function saveDraft(userId, draft) {
  try {
    localStorage.setItem(keyOf(userId), JSON.stringify({ ...draft, savedAt: Date.now() }))
    return true
  } catch {
    return false // 저장 공간이 없거나 브라우저가 막은 경우
  }
}

/** 임시 저장한 글 불러오기 → 객체 또는 null */
export function loadDraft(userId) {
  try {
    const draft = JSON.parse(localStorage.getItem(keyOf(userId)))
    return draft && typeof draft === 'object' ? draft : null
  } catch {
    return null // 저장된 값이 없거나 깨진 경우
  }
}

/** 임시 저장한 글 지우기 (질문을 등록한 뒤에 호출) */
export function clearDraft(userId) {
  try {
    localStorage.removeItem(keyOf(userId))
  } catch {
    // 지우지 못해도 화면 동작에는 영향 없음
  }
}
