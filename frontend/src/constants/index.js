// ── 화면 여러 곳에서 같이 쓰는 고정값 ──
// 와이어프레임 · 회의 결과 기준. 값이 바뀌면 여기만 고치기
// ❓ 코드 숫자(0/1/2)는 API 명세 회의(A3)에서 확정되면 맞추기

/** 질문 작성 · 필터 : 부위 (여러 개 선택 가능) */
export const BODY_PARTS = ['어깨', '복근(코어)', '가슴', '팔(이두/삼두)', '등', '하체', '기타(유산소,식단)']

/** 질문 작성 1단계 분류 */
export const QUESTION_TYPES = [
    { value: 'body', label: '부위별 운동' },
    { value: 'etc', label: '기타 (유산소 · 식단)' },
]

/** 기타 분기 */
export const ETC_CATEGORIES = ['유산소', '기타(식단)']

/** 질문 목록 해결 상태 필터 */
export const STATUS_FILTERS = [
    { value: 'all', label: '전체' },
    { value: 'unsolved', label: '미해결' },
    { value: 'solved', label: '해결됨' },
]

/** 질문 목록 정렬 */
export const SORT_OPTIONS = [
    { value: 'latest', label: '최신순' },
    { value: 'oldest', label: '오래된순' },
    { value: 'likes', label: '좋아요순' },
]

/** 페이지네이션 공통*/
export const PAGE = 1;
export const PAGE_SIZE = 10

/** schema.sql ENUM('USER','ADMIN') */
export const ROLE = { USER: 'USER', ADMIN: 'ADMIN' }

/** 회원 상태 (schema.sql ENUM) */
export const USER_STATE = { ACTIVE: 'ACTIVE', BLOCKED: 'BLOCKED', WITHDRAWN: 'WITHDRAWN' }

/** 회원가입 규칙 (11/5 BE 회의 · schema.sql 기준) */
export const EMAIL_RULE = { max: 100 }
export const PASSWORD_RULE = { min: 8, max: 20 }
export const NICKNAME_RULE = { min: 2, max: 30 }

/** 신고 사유 */
export const REPORT_REASONS = ['욕설 · 비방', '광고 · 홍보', '잘못된 정보', '기타']

/** 정지 기간 ❓ (F2) */
export const BLOCK_PERIODS = [
    { value: 7, label: '7일' },
    { value: 30, label: '30일' },
    { value: 0, label: '영구' },
]
