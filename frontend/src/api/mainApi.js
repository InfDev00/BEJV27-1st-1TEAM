import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'
import { toQuestion } from './questionApi'

// ── 메인(홈) 화면 API ──

// MVP 질문 목록 (BE 질문 → 화면용 질문 배열)
export async function getMvpList(params) {
  if (USE_MOCK) return mockServer.getMvpList(params)
  const res = await client.get('/questions/mvp', { params })
  return res.data.data.map(toQuestion)
}