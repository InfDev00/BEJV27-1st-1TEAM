import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/useAuth'
import Button from './Button'
import BugMark from './BugMark'
import styles from './Header.module.css'

// ── 공통 고정 상단바 (와이어프레임 "공통 : 고정 상단바") ──
// ① 로고 → 메인
// ② 메뉴 : 질문 · 상점 (현재 위치는 라임 + 밑줄)
// ③ 오른쪽 : 비로그인 [로그인][회원가입] / 로그인 아바타·닉네임 | 일반 회원 : 마이페이지 · 로그아웃 / 관리자 : 관리자(관리자 페이지) · 로그아웃
// ④ 스크롤해도 위에 고정

const navClass = ({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`
const textLinkClass = ({ isActive }) => `${styles.textLink} ${isActive ? styles.textActive : ''}`

export default function Header() {
  const { user, isLoggedIn, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <Link to="/" className={styles.logo} aria-label="buGym 메인으로">
            <span className={styles.logoBox}>
              <BugMark size={24} />
            </span>
            <span className={styles.logoText}>buGym</span>
          </Link>
          <nav className={styles.nav} aria-label="주 메뉴">
            <NavLink to="/questions" className={navClass}>
              질문
            </NavLink>
            <NavLink to="/shop" className={navClass}>
              상점
            </NavLink>
          </nav>
        </div>

        <div className={styles.right}>
          {isLoggedIn ? (
            <>
              {/* 벌레 캐릭터 이미지는 확장 단계에서 교체 */}
              <span className={styles.avatar} aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--color-lime)">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
                </svg>
              </span>
              <span className={styles.nickname}>{user.nickname}</span>
              <span className={styles.divider} aria-hidden="true" />
              {/* 관리자는 마이페이지 없이 '관리자'(관리자 페이지)만, 일반 회원은 '관리자' 표시 없이 '마이페이지'만 보임 */}
              {isAdmin ? (
                <NavLink to="/admin" className={textLinkClass}>
                  관리자
                </NavLink>
              ) : (
                <NavLink to="/mypage" className={textLinkClass}>
                  마이페이지
                </NavLink>
              )}
              <button type="button" className={styles.textLink} onClick={handleLogout}>
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" onClick={() => navigate('/login')}>
                로그인
              </Button>
              <Button size="sm" onClick={() => navigate('/signup')}>
                회원가입
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
