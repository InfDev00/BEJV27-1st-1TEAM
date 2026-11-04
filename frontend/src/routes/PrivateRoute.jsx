import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'

// ── 로그인한 사람만 들어올 수 있는 구역 ──
// 비로그인 → /login 으로 보내면서 "원래 가려던 주소"를 state 로 같이 넘김
// → 로그인 성공 후 그 주소로 돌려보낼 수 있음 (LoginPage 에서 location.state.from 사용)
// 화면에서 막는 건 편의용. 진짜 보안은 백엔드 auth 미들웨어(401)가 담당
export default function PrivateRoute() {
  const { isLoggedIn } = useAuth()
  const location = useLocation()

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet /> // 통과 → 자식 라우트(페이지)를 그대로 보여줌
}
