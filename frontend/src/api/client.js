import axios from 'axios'
import { getToken, clearAuth } from '../utils/tokenStorage'

// ── 공통 API 클라이언트 ── (모든 api 파일이 이 client 를 import 해서 사용)

// axios 인스턴스 (기본 주소 /api, 10초 제한)
const client = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
    timeout: 10000, // 10초
    headers: { 'Content-Type': 'application/json' },
})

// 요청 인터셉터 : 로그인 토큰을 모든 요청 헤더에 자동으로 붙임
client.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// 응답 인터셉터 : 401(토큰 만료)이면 자동 로그아웃 (로그인 요청의 401 은 제외)
client.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status
        const isLoginRequest = error.config?.url?.includes('/auth/login')

        if (status === 401 && !isLoginRequest) {
            clearAuth()
            window.dispatchEvent(new Event('auth:logout'))
        }
        return Promise.reject(error)
    },
)

// 에러 → 화면에 보여줄 메시지 (BE 에러 응답 { message })
export function getErrorMessage(error, fallback = '잠시 후 다시 시도해 주세요') {
    if (error.response) {
        if (error.response.status >= 500) return '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요'
        return error.response.data?.message || fallback
    }
    if (error.request) {
        return '서버에 연결할 수 없어요. 네트워크를 확인해 주세요'
    }
    return fallback
}

// 에러 → 상태 코드 (응답이 없으면 null)
export function getErrorStatus(error) {
    return error.response?.status ?? null
}

// 목록 응답 { data: [], pagination } → 페이지용 { items, total, page, size }
export function toPage(res) {
    const { data, pagination } = res.data
    return { items: data, total: pagination.totalCount, page: pagination.page, size: pagination.size }
}

// mock 모드 여부 (.env 의 VITE_USE_MOCK=true 면 BE 없이 mockServer 사용)
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export default client