import client, { USE_MOCK } from './client'
import { mockServer } from '../mocks/mockServer'

// ── 메인(홈) 화면 전용 API ── (URL·응답 모양은 API 명세서 확정 후 맞출 것 ❓)
// ❓ MVP 선정 기준(좋아요 수 자동 vs 관리자 선정)·노출 개수는 회의에서 확정 필요

/** MVP 질문 목록 → 200 */
export async function getMvpList(params) {
  if (USE_MOCK) return mockServer.getMvpList(params)
  const res = await client.get('/questions/mvp', { params })
  return res.data
}