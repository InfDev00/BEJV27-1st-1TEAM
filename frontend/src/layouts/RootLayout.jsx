import { Outlet, ScrollRestoration } from 'react-router-dom'
import Header from '../components/common/Header'
import styles from './RootLayout.module.css'

// ── 모든 페이지의 바깥 틀 ──
// 위에 Header 고정 + 아래 <Outlet/> 자리에 현재 주소의 페이지가 들어옴
// 페이지를 이동해도 Header 는 다시 그려지지 않고 Outlet 부분만 바뀜
export default function RootLayout() {
  return (
    <div className={styles.root}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      {/* 페이지 이동 시 스크롤을 맨 위로 (뒤로가기면 이전 위치 복원) */}
      <ScrollRestoration />
    </div>
  )
}
