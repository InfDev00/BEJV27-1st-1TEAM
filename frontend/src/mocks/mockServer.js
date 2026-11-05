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
  { id: 1, email: 'test@bugym.com', password: 'test1234', nickname: '운동하는버그', role: 0 },
  { id: 2, email: 'admin@bugym.com', password: 'admin1234', nickname: '관리자', role: 1 },
  { id: 3, email: 'blocked@bugym.com', password: 'test1234', nickname: '정지된벌레', role: 0, status: 1 },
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

export const mockServer = {
  async login({ email, password }) {
    await wait()
    const user = users.find((u) => u.email === email && u.password === password)
    if (!user) throw mockError(401, '이메일 또는 비밀번호를 확인하세요')
    if (user.status === 1) throw mockError(403, '이용이 제한된 계정입니다')
    const { password: _pw, ...safeUser } = user
    return { token: `mock-token-${user.id}`, user: safeUser }
  },

  async checkEmail(email) {
    await wait(250)
    if (users.some((u) => u.email === email)) throw mockError(409, '사용 중인 이메일입니다')
    return { available: true }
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
