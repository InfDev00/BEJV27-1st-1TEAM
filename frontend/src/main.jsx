import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import AuthProvider from './contexts/AuthProvider'
import ToastProvider from './contexts/ToastProvider'
import router from './routes/router'
import './styles/global.css'

// 앱의 시작점
// AuthProvider  : 모든 화면에서 useAuth() (로그인 정보) 사용 가능
// ToastProvider : 모든 화면에서 useToast() (알림) 사용 가능
// RouterProvider: 현재 주소에 맞는 레이아웃 + 페이지를 그림
createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AuthProvider>
            <ToastProvider>
                <RouterProvider router={router} />
            </ToastProvider>
        </AuthProvider>
    </StrictMode>,
)
