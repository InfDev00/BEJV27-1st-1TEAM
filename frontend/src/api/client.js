import axios from 'axios'
import { getToken, clearAuth } from '../utils/tokenStorage'

// ── 1. axios 인스턴스 ──
// 모든 API 모듈이 이 client 하나를 import 해서 사용
// baseURL 을 여기서 한 번만 정해두면 각 API 에선 '/questions' 처럼 뒷부분만 쓰면 됨
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000, // 10초 안에 응답 없으면 에러
  headers: { 'Content-Type': 'application/json' },
})

// ── 2. 요청 인터셉터 : 요청이 나가기 직전에 실행 ──
// 로그인 토큰이 있으면 모든 요청 헤더에 자동으로 붙임
// → 각 API 함수에서 매번 Authorization 을 쓸 필요가 없음
client.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── 3. 응답 인터셉터 : 응답을 받은 직후에 실행 ──
// 401 (토큰 없음·만료) 이 오면 저장된 로그인 정보를 지우고
// 'auth:logout' 이벤트를 보내서 AuthContext 가 화면 상태도 로그아웃으로 바꾸게 함
// 단, 로그인 요청 자체의 401 (비밀번호 틀림) 은 제외 → 로그인 화면에서 메시지로 처리
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const isLoginRequest = error.config?.url?.includes('/auth/login')

    if (status === 401 && !isLoginRequest) {
      clearAuth()
      window.dispatchEvent(new Event('auth:logout'))
    }
    return Promise.reject(error) // 에러는 그대로 호출한 쪽으로 넘김
  },
)

// ── 4. 에러 → 화면에 보여줄 메시지 ──
// 백엔드 에러 응답 형식 { message: '...' } 을 팀 공통으로 맞춘다는 전제
// 응답 자체가 없으면(서버 꺼짐, 네트워크) err.response 가 undefined
export function getErrorMessage(error, fallback = '잠시 후 다시 시도해 주세요') {
  if (error.response) {
    // 500번대 = 서버 쪽 문제 (서버 에러, 개발 중 백엔드 꺼짐 → Vite 프록시 500 포함)
    if (error.response.status >= 500) return '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요'
    return error.response.data?.message || fallback
  }
  if (error.request) {
    return '서버에 연결할 수 없어요. 네트워크를 확인해 주세요'
  }
  return fallback
}

export function getErrorStatus(error) {
  return error.response?.status ?? null
}

// 백엔드 없이 화면 작업할 때 true (.env 의 VITE_USE_MOCK)
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export default client
