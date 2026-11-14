import { createContext } from 'react'

// 토스트(잠깐 떴다 사라지는 알림)를 어디서든 띄우기 위한 통로
// 값은 ToastProvider 가 채우고, 꺼낼 때는 useToast() 사용
export const ToastContext = createContext(null)
