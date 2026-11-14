import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'

// ── 비로그인 상태에서만 들어올 수 있는 구역 (로그인, 회원가입) ──
// 이미 로그인했는데 /login 에 들어오면 → 원래 가려던 주소(from)가 있으면 거기로, 없으면 메인으로
// (로그인 성공 직후에도 이 가드가 먼저 실행되기 때문에 from 을 여기서도 챙겨야 함)
export default function GuestRoute() {
  const { isLoggedIn } = useAuth()
  const location = useLocation()

  if (isLoggedIn) {
    const from = location.state?.from?.pathname || '/'
    return <Navigate to={from} replace />
  }
  return <Outlet />
}