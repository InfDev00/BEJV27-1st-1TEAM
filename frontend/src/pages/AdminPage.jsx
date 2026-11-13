import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Input from '../components/common/Input'
import Segmented from '../components/common/Segmented'
import Pagination from '../components/common/Pagination'
import BugAvatar from '../components/common/BugAvatar'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { getReports, solveReport } from '../api/reportApi'
import { getErrorMessage } from '../api/client'
import { getAllUser, getUserAnswers, getUserQuestions } from '../api/adminApi'
import { formatDate } from '../utils/formatDate'
import styles from './AdminPage.module.css'
import { getMvpQuestions } from '../api/questionApi'
import { useAsync } from '../hooks/useAsync'
import { useToast } from '../contexts/useToast'

// 신고 한 건을 표 한 줄 모양으로 바꿈 (신고는 질문 상세에서 접수 → api/reportApi.js 로 불러옴)
const toReportRow = (r) => ({
    id: r.reportId,
    target: r.targetType === 'question' ? '질문' : '답변',
    title: r.targetTitle,
    reporter: r.reporterNickname,
    reported: r.reportedNickname,
    reason: r.reason,
    status: r.status,
    date: formatDate(r.createdAt),
    questionId: r.questionId,
})

// 회원이 작성한 글 조회 : 한 번에 보여줄 개수
const ACTIVITY_PAGE_SIZE = 5

// 신고 목록 : 한 페이지에 보여줄 개수
const REPORT_PAGE_SIZE = 5
const USER_PAGE_SIZE = 10


export default function AdminPage() {
    const { showToast } = useToast()
    const [tab, setTab] = useState('reports')
    const [users, setUsers] = useState([])
    const [usersLoading, setUsersLoading] = useState(true)
    const [usersError, setUsersError] = useState('')
    const [search, setSearch] = useState('')
    const [userSearch, setUserSearch] = useState('')
    const [userStateFilter, setUserStateFilter] = useState('all')
    const [userSort, setUserSort] = useState('createdAt')
    const [userOrder, setUserOrder] = useState('asc')
    const [userPage, setUserPage] = useState(1)
    const [userTotal, setUserTotal] = useState(0)
    const userTotalPages = Math.max(1, Math.ceil(userTotal / USER_PAGE_SIZE))
    const [reportFilter, setReportFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [selectedUser, setSelectedUser] = useState(null)
    // 회원 닉네임을 눌러 '작성한 질문 · 답변'을 보는 영역
    const [viewUser, setViewUser] = useState(null)
    const [activityTab, setActivityTab] = useState('questions') // 'questions' | 'answers'
    const [activityPage, setActivityPage] = useState(1)
    const [activity, setActivity] = useState({ key: '', items: [], total: 0, error: false })
    const [notice, setNotice] = useState('')

    // MVP 목록
    const { data: mvpPage, loading: mvpLoading, error: mvpError } = useAsync(() => getMvpQuestions(1, 100))
    const mvpItems = mvpPage?.items ?? []

    useEffect(() => {
        if (tab !== 'users') return;

        let ignore = false;

        setUsersLoading(true);
        setUsersError('');

        getAllUser({
            page: userPage,
            size: USER_PAGE_SIZE,
            keyword: userSearch.trim(),
            state: userStateFilter,
            sort: userSort,
            order: userOrder,
        })
            .then(({ items, total }) => {
                if (ignore) return;

                setUserTotal(total);
                setUsers(
                    items.map((user) => ({
                        id: user.id,
                        nickname: user.nickname,
                        email: user.email,
                        status: user.state.toLowerCase(), // 'active' | 'blocked' | 'withdrawn'
                    }))
                );
            })
            .catch((error) => {
                if (!ignore) {
                    setUsersError(getErrorMessage(error));
                }
            })
            .finally(() => {
                if (!ignore) setUsersLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [tab, userPage, userSearch, userStateFilter, userSort, userOrder]);

    // 신고 목록 불러오기 (필터 · 페이지가 바뀔 때마다 서버에서 한 페이지씩)
    const {
        data: reportsPage,
        loading: reportsLoading,
        error: reportsError,
        reload: reloadReports,
    } = useAsync(
        () => getReports({ status: reportFilter, page, size: REPORT_PAGE_SIZE })
            .then((res) => ({ ...res, items: res.items.map(toReportRow) })),
        [reportFilter, page],
    )
    const reportTotal = reportsPage?.total ?? 0

    // 미처리 신고 개수 (미해결 목록의 total 을 사용)
    const { data: unsolvedPage, error: unsolvedError, reload: reloadUnsolved } = useAsync(
        () => getReports({ status: 'processing', size: 1 }),
    )

    // 회원이 작성한 글 불러오기 : 회원 · 탭 · 페이지가 바뀔 때마다 (key 가 다르면 '불러오는 중')
    const activityKey = viewUser ? `${viewUser.id}|${activityTab}|${activityPage}` : ''
    const activityLoading = viewUser !== null && activity.key !== activityKey

    useEffect(() => {
        if (!viewUser) return undefined
        let ignore = false // 다른 회원 · 탭으로 바꿨을 때 이전 응답이 덮어쓰지 않게
        const load = activityTab === 'questions' ? getUserQuestions : getUserAnswers
        load(viewUser.id, { page: activityPage, size: ACTIVITY_PAGE_SIZE })
            .then(({ items, total }) => {
                if (!ignore) setActivity({ key: activityKey, items, total, error: false })
            })
            .catch(() => {
                if (!ignore) setActivity({ key: activityKey, items: [], total: 0, error: true })
            })
        return () => {
            ignore = true
        }
    }, [activityKey]) // eslint-disable-line react-hooks/exhaustive-deps

    const openUserActivity = (user) => {
        setViewUser(user)
        setActivityTab('questions')
        setActivityPage(1)
    }

    // 신고 검색 (지금은 현재 페이지 안에서만 검색 — BE 검색 쿼리 확정 후 서버 검색으로 변경)
    const filteredReports = useMemo(
        () =>
            (reportsPage?.items ?? []).filter((r) =>
                `${r.title} ${r.reporter} ${r.reported}`.toLowerCase().includes(search.toLowerCase()),
            ),
        [reportsPage, search],
    )

    // 신고 처리 완료 → 목록 · 미처리 개수 다시 불러오기
    const handleSolve = async (id) => {
        try {
            await solveReport(id)
            setNotice('신고를 완료 처리했습니다.')
            reloadReports()
            reloadUnsolved()
        } catch (error) {
            showToast(getErrorMessage(error), 'error')
        }
    }

    // 회원 정지 및 정지 해제
    const toggleUser = () => {
        if (!selectedUser) return

        const next =
            selectedUser.status === 'active' ? 'blocked' : 'active'

        setUsers((prev) =>
            prev.map((user) =>
                user.id === selectedUser.id
                    ? { ...user, status: next }
                    : user,
            ),
        )

        setSelectedUser(null)
        setNotice('회원 상태를 변경했습니다. (화면 예시)')
    }

    return (
        <div className={styles.page}>
            {/* 페이지 제목 */}
            <div className={styles.heading}>
                <div>
                    <p className={styles.eyebrow}>BUGYM ADMIN</p>
                    <h1>관리자 페이지</h1>
                    <p>
                        신고와 회원 상태를 관리하고 MVP 질문 목록을 확인합니다.
                    </p>
                </div>

                <Badge variant="active">관리자</Badge>
            </div>

            {/* 신고 접수 현황 */}
            <div className={styles.statGrid}>
                <Card>
                    <span className={styles.statLabel}>신고 접수 건수</span>
                    <strong className={styles.statNumber}>{unsolvedPage?.total ?? '-'}</strong>
                    <span className={styles.statHint}>{unsolvedError ? '개수를 불러오지 못했어요' : '처리 대기 신고'}</span>
                </Card>
            </div>

            {/* 탭 메뉴 */}
            <Segmented
                value={tab}
                onChange={(value) => {
                    setTab(value)
                    setSearch('')
                    setPage(1)
                }}
                options={[
                    { value: 'reports', label: '신고 관리' },
                    { value: 'users', label: '회원 관리' },
                    { value: 'mvp', label: 'MVP 목록' },
                ]}
            />

            {/* 신고 관리 */}
            {tab === 'reports' && (
                <Card
                    title="신고 관리"
                    extra={
                        <span className={styles.muted}>
                            총 {reportTotal}건
                        </span>
                    }
                    className={styles.panel}
                >
                    <div className={styles.toolbar}>
                        <Segmented
                            size="sm"
                            value={reportFilter}
                            onChange={(v) => {
                                setReportFilter(v)
                                setPage(1)
                            }}
                            options={[
                                { value: 'all', label: '전체' },
                                { value: 'processing', label: '처리 중' },
                                { value: 'done', label: '완료' },
                            ]}
                        />

                        <div className={styles.search}>
                            <Input
                                placeholder="질문 제목 또는 신고자 검색"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value)
                                    setPage(1)
                                }}
                            />
                        </div>
                    </div>

                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>신고 번호</th>
                                    <th>대상</th>
                                    <th>신고 내용</th>
                                    <th>신고자</th>
                                    <th>신고 대상 회원</th>
                                    <th>접수일</th>
                                    <th>상태</th>
                                    <th>관리</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredReports.map((r) => (
                                    <tr key={r.id}>
                                        <td>#{r.id}</td>
                                        <td>{r.target}</td>

                                        <td>
                                            <strong>
                                                <Link to={`/questions/${r.questionId}`} className={styles.reportLink}>
                                                    {r.title}
                                                </Link>
                                            </strong>
                                            <small>{r.reason}</small>
                                        </td>

                                        <td>{r.reporter}</td>
                                        <td>{r.reported}</td>
                                        <td>{r.date}</td>

                                        <td>
                                            <Badge variant={r.status}>
                                                {r.status === 'processing'
                                                    ? '처리 중'
                                                    : '완료'}
                                            </Badge>
                                        </td>

                                        <td>
                                            {r.status === 'processing' ? (
                                                <Button size="sm" variant="secondary" onClick={() => handleSolve(r.id)}>
                                                    완료 처리
                                                </Button>
                                            ) : (
                                                <span className={styles.muted}>처리됨</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}

                                {reportsLoading && !reportsPage && (
                                    <tr>
                                        <td colSpan="8" className={styles.empty}>
                                            신고 목록을 불러오는 중이에요...
                                        </td>
                                    </tr>
                                )}

                                {reportsError && (
                                    <tr>
                                        <td colSpan="8" className={styles.empty}>
                                            신고 목록을 불러오지 못했어요.{' '}
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={reloadReports}
                                            >
                                                다시 시도
                                            </Button>
                                        </td>
                                    </tr>
                                )}

                                {reportsPage && filteredReports.length === 0 && (
                                    <tr>
                                        <td colSpan="8" className={styles.empty}>
                                            검색 결과가 없습니다.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className={styles.pagination}>
                        <Pagination
                            page={page}
                            totalPages={Math.max(1, Math.ceil(reportTotal / REPORT_PAGE_SIZE))}
                            onChange={setPage}
                        />
                    </div>
                </Card>
            )}

            {/* 회원 관리 */}
            {tab === 'users' && (
                <>
                    <Card
                        title="회원 관리"
                        extra={
                            <span className={styles.muted}>
                                총 {usersLoading ? '-' : userTotal}명
                            </span>
                        }
                        className={styles.panel}
                    >
                        <div className={styles.toolbar}>
                            <div className={styles.search}>
                                <Input
                                    placeholder="닉네임 검색"
                                    aria-label="회원 닉네임 검색"
                                    value={userSearch}
                                    onChange={(e) => {
                                        setUserSearch(e.target.value)
                                        setUserPage(1)
                                    }}
                                />
                            </div>
                            <div className={styles.userFilters}>
                                <label>회원 상태
                                    <select value={userStateFilter} onChange={(e) => {
                                        setUserStateFilter(e.target.value)
                                        setUserPage(1)
                                    }}>
                                        <option value="all">전체</option>
                                        <option value="ACTIVE">활동</option>
                                        <option value="BLOCKED">차단</option>
                                        <option value="WITHDRAWN">탈퇴</option>
                                    </select>
                                </label>
                                <label>정렬 기준
                                    <select value={userSort} onChange={(e) => {
                                        setUserSort(e.target.value)
                                        setUserPage(1)
                                    }}>
                                        <option value="createdAt">가입일</option>
                                        <option value="nickname">닉네임</option>
                                    </select>
                                </label>
                                <label>정렬 방향
                                    <select value={userOrder} onChange={(e) => {
                                        setUserOrder(e.target.value)
                                        setUserPage(1)
                                    }}>
                                        <option value="asc">오름차순</option>
                                        <option value="desc">내림차순</option>
                                    </select>
                                </label>
                            </div>
                        </div>

                        <div className={styles.userList}>
                            {usersLoading ? (
                                <p className={styles.empty}>회원 목록을 불러오는 중입니다.</p>
                            ) : usersError ? (<p className={styles.empty}>{usersError}</p>)
                                : (<>
                                    {users.map((user) => (
                                        <div className={styles.userRow} key={user.id}>
                                            <div className={styles.userInfo}>
                                                <BugAvatar level={user.id} />

                                                <div>
                                                    <strong>
                                                        <button
                                                            type="button"
                                                            className={styles.userLink}
                                                            onClick={() => openUserActivity(user)}
                                                            aria-label={`${user.nickname} 회원이 작성한 질문과 답변 보기`}
                                                        >
                                                            {user.nickname}
                                                        </button>
                                                    </strong>
                                                    <span>
                                                        {user.email} · 회원 번호 {user.id}
                                                    </span>
                                                </div>
                                            </div>

                                            <Badge variant={user.status === 'withdrawn' ? 'unsolved' : user.status}>
                                                {user.status === 'active' ? '정상' : user.status === 'blocked' ? '정지' : '탈퇴'}
                                            </Badge>

                                            {user.status !== 'withdrawn' && (
                                                <Button
                                                    size="sm"
                                                    variant={
                                                        user.status === 'active' ? 'danger' : 'lime'
                                                    }
                                                    onClick={() => setSelectedUser(user)}
                                                >
                                                    {user.status === 'active' ? '회원 정지' : '정지 해제'}
                                                </Button>
                                            )}
                                        </div>
                                    ))}

                                    {users.length === 0 && (
                                        <p className={styles.empty}>
                                            검색 결과가 없습니다.
                                        </p>
                                    )}
                                    <Pagination page={userPage} totalPages={userTotalPages} onChange={setUserPage} />
                                </>)}
                        </div>
                    </Card>

                    {/* 회원 닉네임을 누르면 보이는 '작성한 질문 · 답변' */}
                    {viewUser && (
                        <Card
                            title={`${viewUser.nickname} 회원이 작성한 글`}
                            extra={
                                <Button size="sm" variant="secondary" onClick={() => setViewUser(null)}>
                                    닫기
                                </Button>
                            }
                            className={styles.panel}
                        >
                            <Segmented
                                size="sm"
                                ariaLabel="작성한 글 종류"
                                options={[
                                    { value: 'questions', label: '질문' },
                                    { value: 'answers', label: '답변' },
                                ]}
                                value={activityTab}
                                onChange={(value) => {
                                    setActivityTab(value)
                                    setActivityPage(1)
                                }}
                            />

                            {activityLoading ? (
                                <p className={styles.empty}>불러오는 중이에요...</p>
                            ) : activity.error ? (
                                <p className={styles.empty}>
                                    작성한 글을 불러오지 못했어요.{' '}
                                    <Button size="sm" variant="secondary" onClick={() => openUserActivity(viewUser)}>
                                        다시 시도
                                    </Button>
                                </p>
                            ) : activity.items.length === 0 ? (
                                <p className={styles.empty}>
                                    작성한 {activityTab === 'questions' ? '질문' : '답변'}이 없습니다.
                                </p>
                            ) : (
                                <>
                                    <p className={styles.muted}>
                                        총 {activity.total}건
                                    </p>
                                    <ul className={styles.activityList}>
                                        {activityTab === 'questions'
                                            ? activity.items.map((q) => (
                                                <li className={styles.activityItem} key={q.id}>
                                                    <div className={styles.activityHead}>
                                                        <Badge variant={q.solved ? 'solved' : 'unsolved'}>
                                                            {q.solved ? '해결됨' : '미해결'}
                                                        </Badge>
                                                        {q.tagName && (<span className={styles.muted}>[{q.tagName}]</span>)}
                                                        <span className={styles.muted}>{formatDate(q.createdAt)}</span>
                                                    </div>
                                                    <Link to={`/questions/${q.id}`} className={styles.activityTitle}>
                                                        {q.title}
                                                    </Link>
                                                    <span className={styles.muted}>
                                                        답변 {q.answerCount} · 좋아요 {q.likeCount} · 조회 {q.viewCount}
                                                    </span>
                                                </li>
                                            ))
                                            : activity.items.map((a) => (
                                                <li className={styles.activityItem} key={a.id}>
                                                    <div className={styles.activityHead}>
                                                        {a.accepted && <Badge variant="adopted">✓ 채택된 답변</Badge>}
                                                        <span className={styles.muted}>{formatDate(a.createdAt)}</span>
                                                    </div>
                                                    <Link to={`/questions/${a.questionId}`} className={styles.activityTitle}>
                                                        {a.content}
                                                    </Link>
                                                </li>
                                            ))}
                                    </ul>
                                    <div className={styles.pagination}>
                                        <Pagination
                                            page={activityPage}
                                            totalPages={Math.max(1, Math.ceil(activity.total / ACTIVITY_PAGE_SIZE))}
                                            onChange={setActivityPage}
                                        />
                                    </div>
                                </>
                            )}
                        </Card>
                    )}
                </>
            )}

            {/* MVP 목록 */}
            {tab === 'mvp' && (
                <Card
                    title="MVP 목록"
                    extra={
                        <span className={styles.muted}>
                            선정된 질문 {mvpItems.length}건
                        </span>
                    }
                    className={styles.panel}
                >
                    <div className={styles.toolbar}>
                        <div className={styles.search}>
                            <Input
                                placeholder="질문 제목 또는 작성자 검색"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {mvpError && <p className={styles.empty}>{getErrorMessage(mvpError)}</p>}
                    {mvpLoading && !mvpPage && <p className={styles.empty}>MVP 목록을 불러오는 중이에요...</p>}

                    <div className={styles.mvpList}>
                        {mvpItems
                            .filter((user) =>
                                `${user.title} ${user.nickname}`
                                    .toLowerCase()
                                    .includes(search.toLowerCase()),
                            )
                            .map((user) => (
                                <article className={styles.mvpItem} key={user.id}>
                                    <div className={styles.mvpTop}>
                                        <Badge variant="mvp">MVP</Badge>
                                    </div>

                                    <h3>{user.title}</h3>
                                    <p>{user.content}</p>

                                    <div className={styles.mvpBottom}>

                                        <Link
                                            to={`/questions/${user.id}`} className={styles.activityTitle}>
                                            질문 상세 보기
                                        </Link>
                                    </div>
                                </article>
                            ))}
                    </div>
                </Card>
            )}

            {/* 안내 메시지 */}
            {notice && (
                <p className={styles.notice} role="status">
                    {notice}
                </p>
            )}

            {/* 회원 상태 변경 확인 모달 */}
            <ConfirmDialog
                open={Boolean(selectedUser)}
                title={
                    selectedUser?.status === 'active'
                        ? '회원을 정지할까요?'
                        : '회원 정지를 해제할까요?'
                }
                message={
                    selectedUser
                        ? `${selectedUser.nickname} 회원의 상태를 변경합니다.`
                        : ''
                }
                confirmText={
                    selectedUser?.status === 'active' ? '정지' : '해제'
                }
                danger={selectedUser?.status === 'active'}
                onClose={() => setSelectedUser(null)}
                onConfirm={toggleUser}
            />
        </div>
    )
}