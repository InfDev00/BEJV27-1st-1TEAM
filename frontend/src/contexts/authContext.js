import { createContext } from 'react'

// 로그인 상태를 앱 전체에서 꺼내 쓰기 위한 "통로"
// 값은 AuthProvider 가 채우고, 꺼낼 때는 useAuth() 를 사용
export const AuthContext = createContext(null)
