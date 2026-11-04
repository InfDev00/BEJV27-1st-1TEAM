import { createBrowserRouter } from 'react-router-dom'
import RootLayout from '../layouts/RootLayout'
import AuthLayout from '../layouts/AuthLayout'
import PrivateRoute from './PrivateRoute'
import GuestRoute from './GuestRoute'
import AdminRoute from './AdminRoute'
import LoginPage from '../pages/LoginPage'
import PlaceholderPage from '../pages/PlaceholderPage'
import NotFoundPage from '../pages/NotFoundPage'
import DevComponentsPage from '../pages/DevComponentsPage'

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

const devRoutes = import.meta.env.DEV ? [{ path: '/dev/components', element: <DevComponentsPage /> }] : []

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <PlaceholderPage eyebrow="HOME" title="메인" wbs="5.3" wireframe="05" /> },
      {
        path: '/questions',
        element: <PlaceholderPage eyebrow="COMMUNITY / Q&A" title="질문 게시판" wbs="5.3" wireframe="03" />,
      },
      {
        element: <PrivateRoute />,
        children: [
          {
            path: '/questions/new',
            element: <PlaceholderPage eyebrow="ASK A QUESTION" title="질문 작성" wbs="5.3" wireframe="09" />,
          },
          {
            path: '/questions/:questionId/edit',
            element: <PlaceholderPage eyebrow="EDIT" title="질문 수정" wbs="5.3" wireframe="09" />,
          },
          { path: '/mypage', element: <PlaceholderPage eyebrow="MY PAGE" title="마이페이지" wbs="5.4" wireframe="06" /> },
          { path: '/shop', element: <PlaceholderPage eyebrow="SHOP" title="상점 (확장 단계)" wbs="7.3" /> },
        ],
      },
      // /questions/new 가 /:questionId 에 잡히지 않는 이유 : React Router 는 순서와 관계없이 더 구체적인 경로를 먼저 매칭
      {
        path: '/questions/:questionId',
        element: <PlaceholderPage eyebrow="QUESTION" title="질문 상세" wbs="5.3" wireframe="08" />,
      },
      {
        element: <AdminRoute />,
        children: [
          { path: '/admin', element: <PlaceholderPage eyebrow="ADMIN" title="관리자 페이지" wbs="5.4" wireframe="10 · 11" /> },
        ],
      },
      {
        element: <GuestRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/login', element: <LoginPage /> },
              { path: '/signup', element: <PlaceholderPage eyebrow="JOIN buGym" title="회원가입" wbs="5.2" wireframe="02" /> },
            ],
          },
        ],
      },
      ...devRoutes,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default router
