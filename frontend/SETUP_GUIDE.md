# buGym Frontend 공용 세팅 가이드 (WBS 5.1)

> React 19 + Vite + React Router 7 + axios
> 라우팅 · 레이아웃 · 공용 컴포넌트 · axios · 로그인 상태 · 토스트 · mock 까지 세팅된 뼈대
> 와이어프레임 01 ~ 12 의 검정 + 라임 테마와 같은 색 · 모양
> 각자 담당 페이지는 `router.jsx` 에서 `PlaceholderPage` 를 자기 페이지로 바꿔 끼우면 됨

---

# 1. 실행

```bash
npm install
cp .env.example .env      # Windows cmd : copy .env.example .env
npm run dev               # http://localhost:5173
```

| 확인 주소 | 내용 |
| --- | --- |
| `/dev/components` | **공용 컴포넌트 전부 미리보기** (개발 모드에서만) — 쓰기 전에 여기서 모양 확인 |
| `/login` | 임시 로그인 (mock 계정 `test@bugym.com / test1234`, 관리자 `admin@bugym.com / admin1234`) |
| `/mypage` 등 | 비로그인이면 로그인으로 → 로그인하면 원래 주소로 돌아옴 |

---

# 2. 폴더 구조

```
src/
 ├─ main.jsx                  시작점 : AuthProvider + ToastProvider + RouterProvider
 ├─ routes/
 │   ├─ router.jsx            ★ 라우트 표 (주소 ↔ 페이지 ↔ 권한 ↔ 와이어프레임 번호)
 │   ├─ PrivateRoute.jsx      로그인 필요 구역
 │   ├─ GuestRoute.jsx        비로그인 전용 구역 (로그인 · 회원가입)
 │   └─ AdminRoute.jsx        관리자 구역
 ├─ layouts/
 │   ├─ RootLayout.jsx        공통 고정 상단바 + <Outlet/>
 │   ├─ AuthLayout.jsx        가운데 배치 (로그인 · 회원가입)
 │   └─ PageContainer.jsx     본문 틀 : eyebrow + 제목 + 오른쪽 버튼 + 최대폭 1080
 ├─ components/common/        공용 부품 (아래 5번)
 ├─ contexts/                 로그인 상태(useAuth), 토스트(useToast)
 ├─ api/
 │   ├─ client.js             ★ axios 인스턴스 + 인터셉터 + 에러 메시지 헬퍼
 │   ├─ authApi.js            로그인
 │   ├─ userApi.js            회원가입, 이메일 · 닉네임 중복확인
 │   └─ questionApi.js        질문 목록, (관리자) 삭제
 ├─ constants/index.js        부위 목록, 정렬 · 필터 옵션, 코드값, 신고 사유 등 고정값
 ├─ mocks/mockServer.js       백엔드 없이 쓰는 가짜 응답
 ├─ pages/                    페이지 (지금은 대부분 PlaceholderPage)
 ├─ styles/global.css         ★ 색 · 간격 토큰 (CSS 변수)
 └─ utils/tokenStorage.js     토큰 localStorage 저장 · 삭제
```

**팀 규칙**
  * 2곳 이상에서 쓰는 부품 → `components/common/` / 한 기능 전용 → `components/question/`, `components/auth/`, `components/admin/` …
  * 컴포넌트에서 axios 직접 호출 X → 반드시 `api/` 함수
  * 색은 `#d1f93f` 처럼 직접 쓰지 말고 `var(--color-lime)` 같은 변수 사용
  * 스타일은 CSS Modules (`이름.module.css`)
  * 고정 목록(부위, 정렬 옵션 …)은 `constants/` 에서 import

---

# 3. 라우트 표

| 경로 | 페이지 | 접근 | 와이어프레임 | WBS |
| --- | --- | --- | --- | --- |
| `/` | 메인 | 누구나 | 05 | 5.3 |
| `/questions` | 질문 목록 | 누구나 | 03 | 5.3 |
| `/questions/:questionId` | 질문 상세 | 누구나 | 08 | 5.3 |
| `/questions/new` | 질문 작성 | 로그인 | 09 | 5.3 |
| `/questions/:questionId/edit` | 질문 수정 (작성 화면 재사용) | 로그인 | 09 | 5.3 |
| `/mypage` | 마이페이지 | 로그인 | 06 | 5.4 |
| `/shop` | 상점 | 로그인 | - | 7.3 (확장) |
| `/admin` | 관리자 | 관리자 | 10 · 11 | 5.4 |
| `/login` | 로그인 | 비로그인 | 01 | 5.2 |
| `/signup` | 회원가입 | 비로그인 | 02 | 5.2 |
| `*` | 404 | 누구나 | - | - |

**내 페이지 연결하는 법** (`routes/router.jsx`)
```jsx
// 전
{ path: '/mypage', element: <PlaceholderPage eyebrow="MY PAGE" title="마이페이지" wbs="5.4" wireframe="06" /> },
// 후
import MyPage from '../pages/MyPage'
{ path: '/mypage', element: <MyPage /> },
```

---

# 4. 로그인 상태 · 토스트 쓰기

```jsx
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'

const { user, isLoggedIn, isAdmin, login, logout } = useAuth()   // user = { id, nickname, role }
const { showToast } = useToast()

showToast('임시 저장했어요')            // 성공 (흰색)
showToast('삭제에 실패했어요', 'error') // 실패 (빨강)
```

  * 로그인 성공 : `login(token, user)` → localStorage 저장 + 상단바 자동 변경
  * 새로고침해도 로그인 유지
  * API 가 401 을 주면 자동 로그아웃 (client.js 응답 인터셉터)

---

# 5. 공용 컴포넌트 (실물은 `/dev/components`)

| 컴포넌트 | 와이어프레임에서 쓰는 곳 | 주요 props |
| --- | --- | --- |
| `Button` | 모든 버튼 | `variant` primary · secondary · lime · danger · dangerFill · ghost / `size` sm · md · lg / `fullWidth` |
| `Input` | 로그인 · 회원가입 · 검색 · 답변 · 추가 코멘트 | `label` `hint` `error` `success` `helper` `action` `multiline` `showCount` + input 속성 |
| `Badge` | 해결됨 · 미해결 · MVP · 인기 · 채택 · 처리중 · 완료 · 정상 · 정지 · #태그 | `variant` |
| `Card` | 모든 둥근 박스 | `title` `extra` `padding` |
| `Chip` | 질문 작성 부위 선택 (여러 개), 기타 분기 | `selected` `onClick` |
| `Segmented` | 해결 상태 필터, 질문 분류, 신고 처리 상태, 정지 기간 | `options` `value` `onChange` `size` `stretch` |
| `Modal` | 신고 · 탈퇴 · 회원 정지 · 임시 저장 불러오기 | `open` `onClose` `title` `footer` |
| `ConfirmDialog` | 삭제 · 채택 · 작성 취소 · MVP 해제 | `open` `title` `message` `confirmText` `danger` `loading` `onConfirm` `onClose` |
| `Pagination` | 질문 목록 · 관리자 목록 | `page` `totalPages` `onChange` |
| `LoadingSkeleton` · `EmptyState` · `ErrorState` | 모든 목록의 상태 A · B · C | `count` / `title` `description` children / `message` `onRetry` |
| `BugAvatar` | 질문자 · 답변자 | `level` `size` |
| `BugMark` | 로고, 빈 화면 | `size` `color` |
| `PageContainer` | 모든 페이지 본문 | `eyebrow` `title` `actions` |
| `Header` | 공통 상단바 (자동) | - |

---

# 6. API 호출 패턴

```jsx
import { getQuestions } from '../api/questionApi'
import { getErrorMessage, getErrorStatus } from '../api/client'

const [data, setData] = useState(null)
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')

const load = async () => {
  setLoading(true)
  setError('')
  try {
    setData(await getQuestions({ page: 1, sort: 'latest' }))
  } catch (err) {
    if (getErrorStatus(err) === 404) { /* 상황별 처리 */ }
    setError(getErrorMessage(err))
  } finally {
    setLoading(false)
  }
}

// 그리기
if (loading) return <LoadingSkeleton />
if (error) return <ErrorState message={error} onRetry={load} />
if (data.items.length === 0) return <EmptyState title="조건에 맞는 질문이 없어요" />
```

**axios 가 해주는 것 (client.js)**
| 단계 | 하는 일 |
| --- | --- |
| baseURL | `/api` 자동으로 앞에 붙음 → API 함수엔 `/questions` 만 |
| 요청 인터셉터 | 토큰 있으면 `Authorization: Bearer ...` 자동 추가 |
| 응답 인터셉터 | 401 → 토큰 삭제 + 로그아웃 (로그인 요청의 401 은 제외) |
| `getErrorMessage` | 백엔드 `{ message }` 꺼내기 / 서버 꺼짐이면 연결 안내 문구 |

**mock ↔ 실제 백엔드 전환** : `.env` 의 `VITE_USE_MOCK` 만 `true` / `false`
  * 실제 백엔드 연결 시 vite 프록시가 `/api` 를 `VITE_PROXY_TARGET`(기본 3000) 으로 전달 → CORS 신경 X
  * **API 주소 · 응답 모양은 API 명세서 확정 후 `api/*.js` 와 `mocks/mockServer.js` 를 같이 수정** ❓

---

# 7. ❓ API 명세 회의 후 맞출 것

  1. 에러 응답 `{ message }`, JSON camelCase, 코드값 → `constants/index.js`
  2. 로그인 응답 `{ token, user: { id, nickname, role } }`, 목록 응답 `{ items, total, page, size }` → `api/`, `mocks/`
  3. 한 페이지 개수, 정지 기간 → `constants/index.js` 의 `PAGE_SIZE`, `BLOCK_PERIODS`
  4. 관리자 하위 주소 (`/admin/reports` …) → `router.jsx`
  5. 질문 · 답변 · 관리자 · 마이페이지 API 함수 → `api/` 에 파일 추가 (`answerApi.js`, `adminApi.js`, `myApi.js`)
