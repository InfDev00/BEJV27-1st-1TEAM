import client, { USE_MOCK, toPage } from './client'
import { mockServer } from '../mocks/mockServer'
import { toReport } from './reportApi'

// ── 마이페이지 / 내 정보 API ──

// 레벨 하나에 필요한 경험치 (100마다 레벨업)
const EXP_PER_LEVEL = 100

// BE 회원 정보 → 화면용 프로필 (money → point, level · nextExp 는 exp 로 계산)
function toProfile(user) {
  const exp = user.exp ?? 0
  const level = user.level ?? Math.floor(exp / EXP_PER_LEVEL) + 1
  return { ...user, point: user.money ?? 0, level, nextExp: level * EXP_PER_LEVEL }
}

// 내 프로필 조회
export async function getMyProfile(userId) {
  if (USE_MOCK) return mockServer.getMyProfile(userId)
  const res = await client.get('/users/me')
  return toProfile(res.data.data)
}

// 내 정보 수정
export async function updateMyProfile(userId, data) {
  if (USE_MOCK) return mockServer.updateMyProfile(userId, data)
  const res = await client.patch('/users/me', data)
  return toProfile(res.data.data)
}

// 보유 아이템(홈짐) 목록 조회 (BE 는 pagination 없이 배열로 줌 · isPlaced → equipped)
export async function getHousingItems() {
  if (USE_MOCK) return mockServer.getHousingItems()
  const res = await client.get('/users/me/housing')
  const items = res.data.data
    .filter((item) => Number(item.isVisible) === 1)
    .map((item) => ({ ...item, equipped: Boolean(item.isPlaced) }))
  return { items, total: items.length }
}
// 아이템 배치
export async function toggleHousingItemEquipment(itemId) {
  if (USE_MOCK) return mockServer.equipHousingItem(itemId)
  const res = await client.patch(`/users/me/housing/${itemId}`)
  return res.data.data
}

// 활동 내역 type 별 주소 (질문 / 답변 / 채택된 답변 / 좋아요한 질문)
const ACTIVITY_URL = {
  questions: '/users/me/questions',
  answers: '/users/me/answers',
  solvedAnswers: '/users/me/answers/isAccepted',
  likes: '/users/me/questions/heart',
}

// 활동 내역 조회
export async function getMyActivity(userId, type, params) {
  if (USE_MOCK) return mockServer.getMyActivity(userId, type, params)
  const res = await client.get(ACTIVITY_URL[type], { params })
  return toPage(res)
}

// 내가 신고한 목록
export async function getMyReports(userId, params) {
  if (USE_MOCK) return mockServer.getMyReports(userId, params)
  const res = await client.get('/users/me/reports', { params })
  const page = toPage(res)
  return { ...page, items: page.items.map(toReport) }
}

// 회원 탈퇴 (소프트 삭제)
export async function deleteAccount(userId) {
  if (USE_MOCK) return mockServer.deleteAccount(userId)
  const res = await client.patch('/auth/unregister')
  return res.data.data
}