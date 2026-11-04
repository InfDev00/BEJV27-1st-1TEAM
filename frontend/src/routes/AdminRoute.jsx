import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'

// ── 관리자만 들어올 수 있는 구역 ──
// 비로그인 → 로그인으로 / 로그인했지만 일반 회원 → 메인으로
// 실제 권한 검사는 백엔드 admin 미들웨어(403)가 담당. 여기선 화면 진입만 막음
export default function AdminRoute() {
  const { isLoggedIn, isAdmin } = useAuth()
  const location = useLocation()

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}
