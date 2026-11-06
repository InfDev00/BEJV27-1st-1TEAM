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

const users = [
  { id: 1, email: 'test@bugym.com', password: 'test1234', nickname: '운동하는버그', role: 0, level: 3, exp: 180, nextExp: 300, point: 1230, state: 'active' },
  { id: 2, email: 'admin@bugym.com', password: 'admin1234', nickname: '관리자', role: 1, level: 10, exp: 50, nextExp: 1000, point: 9999, state: 'active' },
]

// 태그 = 부위 + 운동 (증상 태그는 회의에서 제외됨)
// category : 부위별 운동 / 유산소 / 기타(식단)
const TAGS = [
  ['가슴', '벤치프레스'],
  ['등', '랫풀다운'],
  ['하체', '스쿼트'],
  ['팔(이두/삼두)', '덤벨 컬'],
  ['하체', '레그프레스'],
  ['어깨', '숄더 프레스 머신'],
]
const CATEGORIES = ['부위별 운동', '부위별 운동', '부위별 운동', '부위별 운동', '유산소', '기타(식단)']

const TITLES = [
  '벤치프레스 할 때 어깨 앞쪽이 아파요',
  '이 기구 이름이 뭔가요? 등 운동하는 거 같아요',
  '스쿼트 후에 허리만 뻐근해요',
  '팔 운동하면 손목이 먼저 아파요',
  '레그프레스 무게는 어떻게 정하나요?',
  '숄더프레스 할 때 목이 같이 아파요',
]

const questions = Array.from({ length: 37 }, (_, i) => {
  const solved = i % 3 === 0
  return {
    questionId: 37 - i,
    title: TITLES[i % TITLES.length],
    tags: TAGS[i % TAGS.length],
    category: CATEGORIES[i % CATEGORIES.length],
    nickname: `헬린이${String((i % 9) + 1).padStart(2, '0')}`,
    createdAt: new Date(Date.now() - i * 1000 * 60 * 47).toISOString(),
    answerCount: solved ? 2 + (i % 3) : i % 2,
    viewCount: 20 + ((i * 37) % 200),
    likeCount: (i * 7) % 25,
    solved,
    mvp: i === 0 || i === 9,
  }
})

const housingItems = [
  { id: 1, name: '기본 운동매트', equipped: true },
  { id: 2, name: '덤벨 세트', equipped: false },
  { id: 3, name: '네온 조명', equipped: false },
  { id: 4, name: '트로피 선반', equipped: false },
]

const reports = [
  { id: 1, targetTitle: '쉬프트키가 꼬였어요 (질문)', status: 'processing' },
  { id: 2, targetTitle: '스쿼트 자세 맞나요? 의 답변', status: 'done' },
]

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
    .map((q) => ({
      id: q.questionId,
      questionId: q.questionId,
      title: q.title,
      nickname: q.nickname,
      likeCount: q.likeCount,
      answerCount: q.answerCount,
    }))
},
    async updateMyProfile(userId, data) {
    await wait()
    const user = users.find((u) => u.id === userId)
    if (!user) throw mockError(404, '존재하지 않는 회원입니다')
    Object.assign(user, data)
    const { password: _pw, ...safeUser } = user
    return safeUser
  },

  async getExpHistory(userId) {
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
    return reports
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
    const user = { id: users.length + 1, email, password, nickname, role: 0 }
    users.push(user)
    return { userId: user.id }
  },

  async getQuestions({ page = 1, size = 10, sort = 'latest', status = 'all', keyword = '' } = {}) {
    await wait()
    let list = [...questions]
    if (status === 'solved') list = list.filter((q) => q.solved)
    if (status === 'unsolved') list = list.filter((q) => !q.solved)
    if (keyword) list = list.filter((q) => q.title.includes(keyword))
    if (sort === 'oldest') list.reverse()
    if (sort === 'likes') list.sort((a, b) => b.likeCount - a.likeCount)

    const total = list.length
    const start = (page - 1) * size
    return { items: list.slice(start, start + size), total, page, size }
  },

  async deleteQuestion(questionId) {
    await wait()
    const index = questions.findIndex((q) => q.questionId === questionId)
    if (index === -1) throw mockError(404, '존재하지 않는 질문입니다')
    questions.splice(index, 1)
  },
}
