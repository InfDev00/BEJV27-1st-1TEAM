import { getStoredUser, getToken } from '../utils/tokenStorage'
import { BODY_PARTS, QUESTION_TYPES, ROLE } from '../constants'

// ── 백엔드 완성 전 화면 작업용 가짜 응답 ──
// 실제 API 와 "같은 모양"의 데이터를 돌려주는 게 핵심
// → 나중에 USE_MOCK=false 로만 바꾸면 화면 코드는 그대로 동작해야 함
// 응답 모양은 API 명세서 확정 후 반드시 맞춰서 수정할 것 ❓

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

// axios 에러와 같은 모양을 흉내 ( error.response.status / error.response.data.message )
function mockError(status, message) {
  const error = new Error(message)
  error.response = { status, data: { message } }
  return error
}

// 기타 질문의 카테고리 이름 ('기타 (유산소 · 식단)') — 질문 목록 필터와 같은 값을 써야 함
const ETC_CATEGORY = QUESTION_TYPES.find((type) => type.value === 'etc').label

// ── 새로고침해도 질문 데이터가 남도록 브라우저(localStorage)에 저장 ──
// 데이터를 처음 상태로 되돌리려면 : 개발자도구 > Application > Local Storage 에서 아래 키를 지우고 새로고침
// 질문 데이터의 모양을 바꾼 뒤 예전 저장분과 충돌하면 v1 → v2 처럼 키 숫자를 올리면 됨
const STORAGE_KEY = 'bugym-mock-questions-v1'

function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && Array.isArray(saved.questions)) return saved
  } catch {
    // 저장된 값이 없거나 깨졌으면 처음 데이터로 시작
  }
  return null
}

const users = [
  // role : constants 의 ROLE ('USER' | 'ADMIN') — schema.sql ENUM 과 같은 값 (AuthProvider 의 isAdmin 이 이 값으로 관리자를 판단)
  { id: 1, email: 'test@bugym.com', password: 'test1234', nickname: '운동하는버그', role: ROLE.USER },
  { id: 2, email: 'admin@bugym.com', password: 'admin1234', nickname: '관리자', role: ROLE.ADMIN },
]

// ── 질문 샘플 (제목 · 카테고리 · 운동 · 본문) ──
// 카테고리는 부위 6개 중 하나. 목록과 상세가 같은 데이터를 보도록 한 곳에서 만들어 둠
const SAMPLES = [
  { title: '벤치프레스 할 때 어깨 앞쪽이 아파요', category: '가슴', exercises: ['벤치프레스'], content: '벤치프레스를 하면 어깨 앞쪽이 찌릿하게 아파요. 그립 너비나 자세 문제일까요? 무게를 줄여야 할지 고민이에요.' },
  { title: '이 기구 이름이 뭔가요? 등 운동하는 거 같아요', category: '등', exercises: ['랫풀다운'], content: '헬스장에서 위에서 바를 당기는 기구를 봤는데 이름을 모르겠어요. 등 운동 맞나요? 사용법도 알려주세요.' },
  { title: '스쿼트 후에 허리만 뻐근해요', category: '하체', exercises: ['스쿼트'], content: '스쿼트를 하고 나면 허벅지보다 허리가 더 뻐근해요. 자세가 잘못된 걸까요?' },
  { title: '팔 운동하면 손목이 먼저 아파요', category: '팔(이두/삼두)', exercises: ['덤벨 컬'], content: '덤벨 컬을 할 때 이두보다 손목이 먼저 아파요. 손목 보호대를 써야 할까요?' },
  { title: '레그프레스 무게는 어떻게 정하나요?', category: '하체', exercises: ['레그프레스'], content: '레그프레스를 처음 해보는데 무게를 어떻게 정해야 할지 모르겠어요. 몇 회 기준으로 맞추면 좋을까요?' },
  { title: '숄더프레스 할 때 목이 같이 아파요', category: '어깨', exercises: ['숄더 프레스 머신'], content: '숄더프레스를 하면 어깨보다 목(승모근)이 같이 뻐근해요. 어깨에 힘을 주는 방법이 있을까요?' },
  { title: '플랭크 할 때 허리가 아파요', category: '복근(코어)', exercises: ['플랭크'], content: '플랭크를 30초만 해도 허리가 아파요. 복부에 힘이 안 들어가는 것 같은데 어떻게 해야 하나요?' },
]

// 기타(유산소 · 식단) 질문 샘플 — 부위 · 운동기구 없이 내용만 있음
const ETC_SAMPLES = [
  { title: '유산소는 근력 운동 전에 하는 게 좋을까요, 후에 하는 게 좋을까요?', content: '근력 운동과 유산소를 같은 날 하려고 하는데 순서가 고민이에요. 체중 감량이 목표라면 어떤 순서가 좋을까요?' },
  { title: '다이어트 중 단백질은 하루에 얼마나 먹어야 하나요?', content: '체중 감량 중인데 근손실이 걱정돼요. 하루 단백질 섭취량을 어떻게 잡아야 할지 알려주세요.' },
  { title: '공복 유산소 효과가 정말 있나요?', content: '아침에 공복으로 30분 정도 걷거나 뛰는 게 좋다고 하는데, 일반 유산소와 차이가 있는지 궁금해요.' },
]

const ANSWER_TEXTS = [
  '처음에는 기록보다 자세가 먼저예요. 무게를 낮추고 영상으로 자세를 한 번씩 확인해 보세요.',
  '저도 비슷했는데 한 달 정도 가볍게 연습하니까 많이 좋아졌어요!',
  '통증이 계속되면 무리하지 말고 쉬어 주세요. 심하면 전문가에게 확인받는 걸 추천해요.',
  '호흡을 내쉬면서 힘을 주고, 반복 속도를 천천히 가져가면 훨씬 편해요.',
]

const ANSWERERS = [
  { authorId: 4, nickname: '운동하는곰', level: 4 },
  { authorId: 1, nickname: '운동하는버그', level: 2 },
  { authorId: 5, nickname: '근육곰', level: 3 },
  { authorId: 6, nickname: '스쿼트왕', level: 5 },
]

let nextAnswerId = 1
let nextQuestionId = 1

// 처음 한 번만 만드는 기본 질문 37개 (질문 한 건에 상세 내용 · 답변 목록까지 모두 담아 둠)
function buildSeedQuestions() {
  return Array.from({ length: 37 }, (_, i) => {
    const isEtc = i % 8 === 5 // 일부 질문은 기타(유산소 · 식단) 질문
    const sample = isEtc ? ETC_SAMPLES[Math.floor(i / 8) % ETC_SAMPLES.length] : SAMPLES[i % SAMPLES.length]
    const createdAt = Date.now() - i * 1000 * 60 * 47
    const mine = i % 5 === 1 // 일부 질문은 test@bugym.com 계정이 쓴 글 (수정·삭제 확인용)
    const solved = i % 3 === 0
    const answerCount = solved ? 2 + (i % 3) : i % 2

    const answers = Array.from({ length: answerCount }, (_, j) => ({
      answerId: nextAnswerId++,
      ...ANSWERERS[(i + j) % ANSWERERS.length],
      content: ANSWER_TEXTS[(i + j) % ANSWER_TEXTS.length],
      accepted: solved && j === 0, // 해결된 질문은 첫 답변이 채택된 답변
      createdAt: new Date(createdAt + (j + 1) * 1000 * 60 * 20).toISOString(),
    }))

    return {
      questionId: 37 - i,
      title: sample.title,
      content: sample.content,
      category: isEtc ? ETC_CATEGORY : sample.category,
      bodyParts: isEtc ? [] : [sample.category],
      exercises: isEtc ? [] : sample.exercises,
      authorId: mine ? 1 : 100 + (i % 9),
      nickname: mine ? '운동하는버그' : `헬린이${String((i % 9) + 1).padStart(2, '0')}`,
      level: (i % 4) + 1,
      createdAt: new Date(createdAt).toISOString(),
      viewCount: 20 + ((i * 37) % 200),
      likeCount: (i * 7) % 25,
      liked: false,
      mvp: i === 0 || i === 9,
      answers,
    }
  })
}

// 저장된 데이터가 있으면 그대로 사용 (새로고침 후에도 등록 · 답변 · 좋아요 · 채택 · MVP · 삭제가 유지됨)
const saved = loadSaved()
let questions
if (saved) {
  questions = saved.questions
  nextAnswerId = saved.nextAnswerId
  nextQuestionId = saved.nextQuestionId
} else {
  questions = buildSeedQuestions()
  nextQuestionId = 38
}

// ── 신고 ── 질문 상세에서 접수한 신고가 관리자 페이지 '신고 관리'에 쌓임
const snippet = (text) => (text.length > 30 ? `${text.slice(0, 30)}…` : text)

// 처음 한 번만 만드는 기본 신고 4건 (실제 질문 · 답변을 가리키게 해서 관리자 화면에서 상세로 이동 가능)
function buildSeedReports(list) {
  const day = 1000 * 60 * 60 * 24
  const withAnswers = list.filter((q) => q.answers.length > 0)
  const seeds = [
    { reportId: 104, kind: 'question', q: list[2], reporter: '헬린이A', reason: '잘못된 정보', status: 'processing', ago: 1 },
    { reportId: 103, kind: 'answer', q: withAnswers[0], reporter: '운동초보', reason: '욕설 · 비방', status: 'processing', ago: 2 },
    { reportId: 102, kind: 'question', q: list[7], reporter: '헬스초보', reason: '광고 · 홍보', status: 'done', ago: 3 },
    { reportId: 101, kind: 'answer', q: withAnswers[1], reporter: '초보탈출', reason: '기타', status: 'done', ago: 4 },
  ]
  return seeds.map(({ reportId, kind, q, reporter, reason, status, ago }) => {
    const answer = kind === 'answer' ? q.answers[0] : null
    const target = answer ?? q
    return {
      reportId,
      targetType: kind,
      targetId: answer ? answer.answerId : q.questionId,
      questionId: q.questionId,
      targetTitle: answer ? snippet(answer.content) : q.title,
      reporterId: null,
      reporterNickname: reporter,
      reportedUserId: target.authorId,
      reportedNickname: target.nickname,
      reason,
      status,
      createdAt: new Date(Date.now() - ago * day).toISOString(),
    }
  })
}

// 예전 저장분(신고 정보가 없는 것)도 그대로 쓸 수 있게 없으면 기본 신고로 채움
let reports = saved?.reports ?? buildSeedReports(questions)
let nextReportId = saved?.nextReportId ?? 105

// ── 마이페이지 · 메인 화면용 : 프로필(닉네임 수정 등)과 홈짐 아이템 ──
// 레벨 · 경험치 · 포인트는 임시 샘플 값 (백엔드 연결 후에는 API 응답으로 교체)
const DEFAULT_HOUSING_ITEMS = [
  { id: 1, name: '러닝머신', equipped: true },
  { id: 2, name: '덤벨 세트', equipped: true },
  { id: 3, name: '요가 매트', equipped: false },
  { id: 4, name: '벽걸이 TV', equipped: false },
  { id: 5, name: '네온 간판', equipped: false },
]
const EXP_HISTORY = [
  { id: 1, reason: '질문 작성', exp: 10 },
  { id: 2, reason: '답변 작성', exp: 15 },
  { id: 3, reason: '내 답변이 채택됨', exp: 30 },
  { id: 4, reason: '좋아요를 받음', exp: 5 },
]
let profiles = saved?.profiles ?? {} // { 회원번호: { nickname } } — 수정한 값만 저장
let housingItems = saved?.housingItems ?? DEFAULT_HOUSING_ITEMS.map((item) => ({ ...item }))
users.forEach((u) => {
  if (profiles[u.id]?.nickname) u.nickname = profiles[u.id].nickname // 새로고침 후에도 바꾼 닉네임 유지
})

// 데이터를 바꾼 뒤에는 항상 호출해서 localStorage 에 저장
function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ questions, nextAnswerId, nextQuestionId, reports, nextReportId, profiles, housingItems }),
    )
  } catch {
    // 저장 공간이 없거나 막혀 있으면 이번 접속 동안만 유지됨
  }
}
persist()

// 채택된 답변이 있으면 해결됨 — 목록 · 상세가 같은 규칙을 쓰도록 한 곳에서 계산
const isSolved = (q) => q.answers.some((a) => a.accepted)

const toSummary = (q) => ({
  questionId: q.questionId,
  title: q.title,
  category: q.category,
  nickname: q.nickname,
  createdAt: q.createdAt,
  answerCount: q.answers.length,
  viewCount: q.viewCount,
  likeCount: q.likeCount,
  solved: isSolved(q),
  mvp: q.mvp,
})

function findQuestion(questionId) {
  const question = questions.find((q) => q.questionId === Number(questionId))
  if (!question) throw mockError(404, '존재하지 않는 질문입니다')
  return question
}

// 진짜 백엔드는 요청 헤더의 토큰으로 로그인 사용자를 알아냄 → 여기서는 저장된 로그인 정보를 사용
function requireLogin() {
  const user = getToken() ? getStoredUser() : null
  if (!user) throw mockError(401, '로그인이 필요합니다')
  return user
}

function findUser(userId) {
  const user = users.find((u) => u.id === Number(userId))
  if (!user) throw mockError(404, '존재하지 않는 회원입니다')
  return user
}

// 마이페이지 · 메인 카드에 보여줄 내 정보 (비밀번호는 제외)
function toProfile(user) {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    level: user.role === ROLE.ADMIN ? 10 : 3,
    exp: 120,
    nextExp: 300,
    point: 1250,
    status: 'active',
  }
}

function requireAdmin() {
  const user = requireLogin()
  if (user.role !== ROLE.ADMIN) throw mockError(403, '관리자만 접근할 수 있습니다')
  return user
}

export const mockServer = {
  async login({ email, password }) {
    await wait()
    const user = users.find((u) => u.email === email && u.password === password)
    if (!user) throw mockError(401, '이메일 또는 비밀번호를 확인하세요')
    const { password: _pw, ...safeUser } = user
    return { token: `mock-token-${user.id}`, user: safeUser }
  },

  async checkEmail(email) {
    await wait(250)
    if (users.some((u) => u.email === email)) throw mockError(409, '사용 중인 이메일입니다')
    return { available: true }
  },

  async getMyProfile(userId) {
  await wait(250)
  const user = users.find((u) => u.id === userId)
  if (!user) throw mockError(404, '존재하지 않는 회원입니다')
  const { password: _pw, ...safeUser } = user
  return safeUser
},

async getMvpList({ size = 5 } = {}) {
    await wait()
    return questions
      .filter((q) => q.mvp)
      .slice(0, size)
      .map((q) => ({ id: q.questionId, ...toSummary(q) }))
},
    async updateMyProfile(userId, data) {
    await wait()
    const user = users.find((u) => u.id === userId)
    if (!user) throw mockError(404, '존재하지 않는 회원입니다')
    Object.assign(user, data)
    const { password: _pw, ...safeUser } = user
    return safeUser
  },

  async getExpHistory(/*userId : 실제 API에서 사용, MOCK은 고정 데이터*/) {
    await wait(200)
    return [
      { id: 1, reason: '질문이 채택되었어요', exp: 20, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString() },
      { id: 2, reason: '답변을 작성했어요', exp: 5, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString() },
      { id: 3, reason: '질문을 작성했어요', exp: 5, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString() },
    ]
  },

  async getHousingItems() {
    await wait(250)
    return housingItems.map((item) => ({ ...item }))
  },

  async equipHousingItem(itemId) {
    await wait(250)
    housingItems.forEach((item) => { item.equipped = item.id === itemId })
    return housingItems.map((item) => ({ ...item }))
  },

  // ❓ 작성한 답변·채택된 답변은 answer mock 데이터가 아직 없어서 빈 배열 반환
  // ❓ 좋아요한 질문도 QuestionLike mock 매핑이 아직 없어서 임시로 좋아요 많은 질문으로 대체
  async getMyActivity(userId, type) {
    await wait()
    const me = users.find((u) => u.id === userId)
    if (type === 'questions') {
      return questions
        .filter((q) => q.nickname === me?.nickname)
        .map((q) => ({ id: q.questionId, title: q.title }))
    }
    if (type === 'likes') {
      return questions
        .filter((q) => q.likeCount > 15)
        .slice(0, 5)
        .map((q) => ({ id: q.questionId, title: q.title }))
    }
    return []
  },

  async getMyReports(userId) {
    await wait(200)
    const me = users.find((u) => u.id === userId)
    return reports.filter((r) => r.reporterNickname === me?.nickname)
  },

  async deleteAccount(userId, password) {
    await wait()
    const user = users.find((u) => u.id === userId)
    if (!user) throw mockError(404, '존재하지 않는 회원입니다')
    if (user.password !== password) throw mockError(403, '비밀번호가 일치하지 않아요')
    const index = users.indexOf(user)
    users.splice(index, 1)
  },

  async checkNickname(nickname) {
    await wait(250)
    if (users.some((u) => u.nickname === nickname)) throw mockError(409, '사용 중인 닉네임입니다')
    return { available: true }
  },

  async signup({ email, password, nickname }) {
    await wait()
    if (users.some((u) => u.email === email)) throw mockError(409, '사용 중인 이메일입니다')
    if (users.some((u) => u.nickname === nickname)) throw mockError(409, '사용 중인 닉네임입니다')
    const user = { id: users.length + 1, email, password, nickname, role: ROLE.USER }
    users.push(user)
    return { userId: user.id }
  },

  // ── 메인 화면 ──
  // MVP 질문 : 관리자가 MVP 로 선정한 질문, 좋아요 많은 순
  async getMvpList({ size = 5 } = {}) {
    await wait()
    return questions
      .filter((q) => q.mvp)
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, size)
      .map((q) => ({ id: q.questionId, questionId: q.questionId, title: q.title, nickname: q.nickname, likeCount: q.likeCount }))
  },

  // ── 마이페이지 ──
  async getMyProfile(userId) {
    await wait(250)
    return toProfile(findUser(userId))
  },

  async updateMyProfile(userId, { nickname = '' } = {}) {
    await wait(250)
    const user = findUser(userId)
    const next = String(nickname).trim()
    if (!next) throw mockError(400, '닉네임을 입력해 주세요')
    if (users.some((u) => u.id !== user.id && u.nickname === next)) throw mockError(409, '사용 중인 닉네임입니다')
    user.nickname = next
    profiles = { ...profiles, [user.id]: { ...profiles[user.id], nickname: next } }
    persist()
    return toProfile(user)
  },

  async getExpHistory() {
    await wait(250)
    return EXP_HISTORY.map((h) => ({ ...h }))
  },

  async getHousingItems() {
    await wait(250)
    return housingItems.map((item) => ({ ...item }))
  },

  // 아이템 장착 : 누를 때마다 장착 ↔ 해제 → 바뀐 전체 목록을 돌려줌
  async equipHousingItem(itemId) {
    await wait(250)
    const item = housingItems.find((i) => i.id === Number(itemId))
    if (!item) throw mockError(404, '존재하지 않는 아이템입니다')
    item.equipped = !item.equipped
    persist()
    return housingItems.map((i) => ({ ...i }))
  },

  // 활동 내역 : 작성한 질문 / 작성한 답변 / 채택된 답변 / 좋아요한 질문  → [{ id, title }]
  async getMyActivity(userId, type) {
    await wait(250)
    const me = Number(userId)
    const byLatest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    if (type === 'questions') {
      return questions.filter((q) => q.authorId === me).sort(byLatest).map((q) => ({ id: q.questionId, title: q.title }))
    }
    if (type === 'likes') {
      return questions.filter((q) => q.liked).sort(byLatest).map((q) => ({ id: q.questionId, title: q.title }))
    }
    if (type === 'answers' || type === 'solvedAnswers') {
      return questions
        .flatMap((q) =>
          q.answers
            .filter((a) => a.authorId === me && (type === 'answers' || a.accepted))
            .map((a) => ({ id: a.answerId, title: q.title, createdAt: a.createdAt })),
        )
        .sort(byLatest)
        .map(({ id, title }) => ({ id, title }))
    }
    throw mockError(400, '알 수 없는 활동 종류입니다')
  },

  // 내가 신고한 목록 (질문 상세에서 접수한 신고)
  async getMyReports(userId) {
    await wait(250)
    return reports
      .filter((r) => r.reporterId === Number(userId))
      .map((r) => ({ id: r.reportId, targetTitle: r.targetTitle, status: r.status }))
  },

  // 회원 탈퇴 : 비밀번호가 맞아야 함 (연습용 서버에서는 새로고침하면 계정이 다시 살아남)
  async deleteAccount(userId, password) {
    await wait()
    const user = findUser(userId)
    if (user.password !== password) throw mockError(403, '비밀번호가 일치하지 않아요')
    users.splice(users.indexOf(user), 1)
    return {}
  },

  async getQuestions({ page = 1, size = 10, sort = 'latest', status = 'all', keyword = '', category = '', mvp } = {}) {
    await wait()
    let list = questions.map(toSummary)
    if (status === 'solved') list = list.filter((q) => q.solved)
    if (status === 'unsolved') list = list.filter((q) => !q.solved)
    // mvp=true로 요청하면 MVP로 선정된 질문만 반환
    if (mvp === true || mvp === 'true') list = list.filter((q) => q.mvp)
    if (mvp === false || mvp === 'false') list = list.filter((q) => !q.mvp)
    if (category) list = list.filter((q) => q.category === category)
    if (keyword) list = list.filter((q) => q.title.includes(keyword))
    // 정렬 : 새 질문이 최상단에 오도록 최신순은 작성 시각으로 직접 정렬
    const byLatest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    if (sort === 'oldest') list.sort((a, b) => byLatest(b, a))
    else if (sort === 'likes') list.sort((a, b) => b.likeCount - a.likeCount || byLatest(a, b))
    else list.sort(byLatest)

    const total = list.length
    const start = (page - 1) * size
    return { items: list.slice(start, start + size), total, page, size }
  },

  // 질문 상세 : 질문 + 작성자 + 답변 목록 (실제 API 도 한 번에 내려주는 모양을 가정 ❓)
  async getQuestion(questionId) {
    await wait()
    const q = findQuestion(questionId)
    return {
      ...q,
      bodyParts: [...q.bodyParts],
      exercises: [...q.exercises],
      solved: isSolved(q),
      answers: q.answers.map((a) => ({ ...a })),
    }
  },

  async createAnswer(questionId, { content }) {
    await wait(250)
    const user = requireLogin()
    const q = findQuestion(questionId)
    const answer = {
      answerId: nextAnswerId++,
      authorId: user.id,
      nickname: user.nickname,
      level: 1,
      content,
      accepted: false,
      createdAt: new Date().toISOString(),
    }
    q.answers.push(answer)
    persist()
    return { answerId: answer.answerId }
  },

  async acceptAnswer(questionId, answerId) {
    await wait(250)
    const user = requireLogin()
    const q = findQuestion(questionId)
    // 질문 작성자 본인 또는 관리자만 채택 가능
    if (user.role !== ROLE.ADMIN && q.authorId !== user.id) throw mockError(403, '질문 작성자 본인만 답변을 채택할 수 있습니다')
    if (isSolved(q)) throw mockError(409, '이미 채택된 답변이 있습니다')
    const answer = q.answers.find((a) => a.answerId === Number(answerId))
    if (!answer) throw mockError(404, '존재하지 않는 답변입니다')
    answer.accepted = true
    persist()
    return { answerId: answer.answerId }
  },

  async toggleLike(questionId) {
    await wait(200)
    requireLogin()
    const q = findQuestion(questionId)
    q.liked = !q.liked
    q.likeCount += q.liked ? 1 : -1
    persist()
    return { liked: q.liked, likeCount: q.likeCount }
  },

  async toggleMvp(questionId) {
    await wait(200)
    const user = requireLogin()
    if (user.role !== ROLE.ADMIN) throw mockError(403, '관리자만 선정할 수 있습니다')
    const q = findQuestion(questionId)
    q.mvp = !q.mvp
    persist()
    return { mvp: q.mvp }
  },

  // 질문 등록 (로그인 필요) → 새 질문은 목록 최상단에 표시됨
  // 부위별 질문(body) : bodyParts · exercises 저장 / 기타 질문(etc) : 부위 · 운동기구 없이 내용만 저장
  async createQuestion(payload = {}) {
    await wait()
    const user = requireLogin()

    const type = payload.type === 'etc' ? 'etc' : 'body'
    const title = String(payload.title ?? '').trim()
    const content = String(payload.content ?? '').trim()
    if (!title) throw mockError(400, '질문 제목을 입력해 주세요')
    if (!content) throw mockError(400, '질문 내용을 입력해 주세요')

    const bodyParts = type === 'body' ? (payload.bodyParts ?? []).filter((part) => BODY_PARTS.includes(part)) : []
    if (type === 'body' && bodyParts.length === 0) throw mockError(400, '운동 부위를 하나 이상 선택해 주세요')

    const question = {
      questionId: nextQuestionId++,
      title,
      content,
      category: type === 'etc' ? ETC_CATEGORY : bodyParts.includes(payload.category) ? payload.category : bodyParts[0],
      bodyParts,
      exercises: type === 'body' ? [...(payload.exercises ?? [])] : [],
      authorId: user.id,
      nickname: user.nickname,
      level: user.level ?? 1,
      createdAt: new Date().toISOString(),
      viewCount: 0,
      likeCount: 0,
      liked: false,
      mvp: false,
      answers: [],
    }
    questions.unshift(question)
    persist()
    return { questionId: question.questionId }
  },

  // 신고 접수 (로그인 필요) : 질문 또는 답변을 신고하면 관리자 '신고 관리'에 처리 중 상태로 쌓임
  async createReport({ targetType, targetId, reason } = {}) {
    await wait(250)
    const user = requireLogin()
    if (targetType !== 'question' && targetType !== 'answer') throw mockError(400, '신고 대상을 확인해 주세요')
    if (!String(reason ?? '').trim()) throw mockError(400, '신고 사유를 선택해 주세요')

    // 신고 대상(질문 / 답변)과 그 작성자를 서버가 직접 찾아서 저장 (화면에서 보낸 값은 믿지 않음)
    let question
    let answer = null
    if (targetType === 'question') {
      question = findQuestion(targetId)
    } else {
      question = questions.find((q) => q.answers.some((a) => a.answerId === Number(targetId)))
      answer = question?.answers.find((a) => a.answerId === Number(targetId)) ?? null
      if (!answer) throw mockError(404, '존재하지 않는 답변입니다')
    }
    const target = answer ?? question
    const id = Number(targetId)

    // 같은 사람이 같은 대상을 중복 신고하는 것 막기
    if (reports.some((r) => r.reporterId === user.id && r.targetType === targetType && r.targetId === id)) {
      throw mockError(409, '이미 신고한 글입니다')
    }

    const report = {
      reportId: nextReportId++,
      targetType,
      targetId: id,
      questionId: question.questionId,
      targetTitle: answer ? snippet(answer.content) : question.title,
      reporterId: user.id,
      reporterNickname: user.nickname,
      reportedUserId: target.authorId,
      reportedNickname: target.nickname,
      reason: String(reason).trim(),
      status: 'processing',
      createdAt: new Date().toISOString(),
    }
    reports.unshift(report)
    persist()
    return { reportId: report.reportId }
  },

  // (관리자) 신고 목록 — 최신순, status 로 거르기 가능
  async getReports({ status = 'all' } = {}) {
    await wait()
    requireAdmin()
    let items = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    if (status !== 'all') items = items.filter((r) => r.status === status)
    return { items: items.map((r) => ({ ...r })), total: items.length }
  },

  // (관리자) 회원이 작성한 질문 목록 — 최신순, 페이지 나눔
  async getUserQuestions(userId, { page = 1, size = 5 } = {}) {
    await wait()
    requireAdmin()
    const list = questions
      .filter((q) => q.authorId === Number(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(toSummary)
    const start = (page - 1) * size
    return { items: list.slice(start, start + size), total: list.length, page, size }
  },

  // (관리자) 회원이 작성한 답변 목록 — 최신순, 페이지 나눔 (어느 질문에 단 답변인지 함께 내려줌)
  async getUserAnswers(userId, { page = 1, size = 5 } = {}) {
    await wait()
    requireAdmin()
    const list = questions
      .flatMap((q) =>
        q.answers
          .filter((a) => a.authorId === Number(userId))
          .map((a) => ({
            answerId: a.answerId,
            questionId: q.questionId,
            questionTitle: q.title,
            content: a.content,
            accepted: a.accepted,
            createdAt: a.createdAt,
          })),
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    const start = (page - 1) * size
    return { items: list.slice(start, start + size), total: list.length, page, size }
  },

  // (관리자) 신고 처리 상태 변경 : processing(처리 중) ↔ done(완료)
  async updateReportStatus(reportId, status) {
    await wait(250)
    requireAdmin()
    if (status !== 'processing' && status !== 'done') throw mockError(400, '처리 상태를 확인해 주세요')
    const report = reports.find((r) => r.reportId === Number(reportId))
    if (!report) throw mockError(404, '존재하지 않는 신고입니다')
    report.status = status
    persist()
    return { reportId: report.reportId, status }
  },
}
