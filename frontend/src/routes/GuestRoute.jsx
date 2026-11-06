import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'

// ── 비로그인 상태에서만 들어올 수 있는 구역 (로그인, 회원가입) ──
// 이미 로그인했는데 /login 에 들어오면 메인으로 보냄
export default function GuestRoute() {
  const { isLoggedIn } = useAuth()

  if (isLoggedIn) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}
