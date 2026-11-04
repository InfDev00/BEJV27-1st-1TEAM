import { useContext } from 'react'
import { AuthContext } from './authContext'

// 사용법 : const { user, isLoggedIn, isAdmin, login, logout } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    // AuthProvider 바깥에서 쓰면 바로 알 수 있게 에러
    throw new Error('useAuth 는 <AuthProvider> 안에서만 사용할 수 있어요')
  }
  return context
}
