import { Outlet } from 'react-router-dom'
import styles from './AuthLayout.module.css'

// ── 로그인·회원가입 전용 틀 ──
// RootLayout(Header) 안쪽에 한 번 더 들어가는 레이아웃 (중첩 레이아웃)
// 화면 가운데에 카드를 놓는 배치만 담당. 카드 안 내용은 각 페이지가 결정
export default function AuthLayout() {
  return (
    <div className={styles.wrapper}>
      <Outlet />
    </div>
  )
}
