import { createBrowserRouter } from 'react-router-dom'
import RootLayout from '../layouts/RootLayout'
import AuthLayout from '../layouts/AuthLayout'
import PrivateRoute from './PrivateRoute'
import GuestRoute from './GuestRoute'
import AdminRoute from './AdminRoute'
import LoginPage from '../pages/LoginPage'
// import PlaceholderPage from '../pages/PlaceholderPage' // 준비 중인 페이지입니다. 
import NotFoundPage from '../pages/NotFoundPage'
import DevComponentsPage from '../pages/DevComponentsPage'
import QuestionDetailPage from '../pages/QuestionDetailPage'
import QuestionListPage from '../pages/QuestionListPage'
import QuestionWritePage from '../pages/QuestionWritePage'
import AdminPage from '../pages/AdminPage'
import MainPage from '../pages/MainPage'
import MyPage from '../pages/MyPage'
import SignupPage from '../pages/SignupPage'
import ShopPage from '../pages/ShopPage'

// ── 라우트 표 (와이어프레임 01 ~ 12 와 1:1) ──
//
//  RootLayout (공통 고정 상단바)
//   ├─ /                              메인                 누구나        WF 05      WBS 5.3
//   ├─ /questions                     질문 목록            누구나        WF 03      WBS 5.3
//   ├─ /questions/:questionId         질문 상세            누구나        WF 08      WBS 5.3
//   ├─ PrivateRoute (로그인 필요)
//   │   ├─ /questions/new             질문 작성                          WF 09      WBS 5.3
//   │   ├─ /questions/:questionId/edit 질문 수정 (작성 화면 재사용)        WF 09
//   │   ├─ /mypage                    마이페이지                         WF 06      WBS 5.4
//   │   └─ /shop                      상점 (확장 단계)                              WBS 7.3
//   ├─ AdminRoute (관리자)
//   │   └─ /admin                     관리자 페이지                      WF 10·11   WBS 5.4
//   ├─ GuestRoute (비로그인 전용) → AuthLayout (가운데 배치)
//   │   ├─ /login                     로그인                             WF 01      WBS 5.2
//   │   └─ /signup                    회원가입                           WF 02      WBS 5.2
//   └─ *                              404
//
// path 없이 element 만 있는 객체 = "감싸는 역할"만 하는 라우트 (레이아웃 · 가드)
// 자식 페이지는 부모의 <Outlet/> 자리에 그려짐
// 담당자는 PlaceholderPage 를 자기 페이지 컴포넌트로 바꾸기만 하면 됨
// ❓ 관리자 하위 주소(/admin/reports …) 는 회의(F1) 후 추가

const devRoutes = import.meta.env.DEV // 개발용 라우터 
    ? [
        { // 컴포넌트 확인용 페이지
            path: '/dev/components',
            element: <DevComponentsPage />
        },
        { // 개발 중 질문 작성 페이지를 로그인 없이 확인하기 위한 임시 경로
            path: '/dev/question-write',
            element: <QuestionWritePage />
        },
        { // 개발 중 질문 상세 페이지를 로그인 없이 확인하기 위한 임시 경로
            path: '/dev/question-detail/:questionId',
            element: <QuestionDetailPage />
        },
    ]
    : []

const router = createBrowserRouter([
    {
        element: <RootLayout />,
        children: [
            { // 로그인 사용자
                element: <PrivateRoute />,
                children: [
                    {
                        path: '/questions/new',
                        element: <QuestionWritePage />,
                    },
                    {
                        // 질문 수정 : 작성 화면을 재사용 (주소에 질문 번호가 있으면 수정 모드)
                        path: '/questions/:questionId/edit',
                        element: <QuestionWritePage />,
                    },
                    {
                        path: '/mypage',
                        element: <MyPage />
                    },
                    {
                        path: '/shop',
                        element: <ShopPage />
                    },
                ],
            },
            { // 관리자 사용자
                element: <AdminRoute />,
                children: [
                    {
                        path: '/admin',
                        element: <AdminPage />
                    },
                ],
            },
            { // 비로그인 사용자만 로그인/회원가입 페이지 접근 가능, 로그인한 사용자가 로그인/회원가입 페이지 접근 시 기존 페이지로 전환
                element: <GuestRoute />,
                children: [
                    {
                        element: <AuthLayout />,
                        children: [
                            {
                                path: '/login',
                                element: <LoginPage />
                            },
                            {
                                path: '/signup',
                                element: <SignupPage />
                            },
                        ],
                    },
                ],
            },
            { // 공개
                path: '/',
                element: <MainPage />
            },
            {
                path: '/questions',
                element: <QuestionListPage />,
            },
            {
                path: '/questions/:questionId',
                element: <QuestionDetailPage />,
            },
            ...devRoutes,
            { // 없는 URL 안내 
                path: '*',
                element: <NotFoundPage />
            },
        ],
    },
])

export default router