import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { clearAuth, getStoredUser, getToken, saveAuth } from '../utils/tokenStorage'
import { ROLE } from '../constants'

// ── 로그인 상태 관리 ──
// 왜 Context 인가?
//   Header(닉네임 표시), 라우트 가드(접근 막기), 로그인 페이지(로그인 처리)가
//   전부 같은 로그인 정보를 필요로 함 → props 로 여러 단계 내려주는 대신 한 곳에 두고 꺼내 씀
//
// 새로고침해도 로그인 유지 : 처음 렌더링할 때 localStorage 에서 읽어서 초기값으로 사용

export default function AuthProvider({ children }) {
  // useState(() => ...) : 함수로 넘기면 첫 렌더링 때 한 번만 실행 (매번 localStorage 읽지 않음)
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null))

  const login = useCallback((token, loginUser) => {
    saveAuth(token, loginUser)
    setUser(loginUser)
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setUser(null)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser
      const nextUser = { ...currentUser, ...updates }
      saveAuth(getToken(), nextUser)
      return nextUser
    })
  }, [])

  // axios 응답 인터셉터가 401 을 받으면 'auth:logout' 이벤트를 보냄 → 화면 상태도 로그아웃으로
  useEffect(() => {
    const handleForcedLogout = () => setUser(null)
    window.addEventListener('auth:logout', handleForcedLogout)
    return () => window.removeEventListener('auth:logout', handleForcedLogout) // 정리(clean-up)
  }, [])

  // useMemo : user 가 바뀔 때만 새 객체를 만듦 → 불필요한 리렌더링 방지
  const value = useMemo(
    () => ({
      user,
      isLoggedIn: user !== null,
      isAdmin: user?.role === ROLE.ADMIN,
      login,
      logout,
      updateUser,
    }),
    [user, login, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
