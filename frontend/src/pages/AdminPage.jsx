import { useMemo, useState } from 'react'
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
import { blockUser, unblockUser, getAllUser, getUserAnswers, getUserQuestions } from '../api/adminApi'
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


export default function AdminPage() {
  const { showToast } = useToast()
  const [tab, setTab] = useState('reports')
  const [search, setSearch] = useState('')
  const [reportFilter, setReportFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedMember, setSelectedMember] = useState(null)
  // 회원 닉네임을 눌러 '작성한 질문 · 답변'을 보는 영역
  const [viewMember, setViewMember] = useState(null)
  const [activityTab, setActivityTab] = useState('questions') // 'questions' | 'answers'
  const [activityPage, setActivityPage] = useState(1)
  const [notice, setNotice] = useState('')
  const [togglingMember, setTogglingMember] = useState(false) // 회원 정지 · 해제 요청 중

  // MVP 목록
  const { data: mvpPage, loading: mvpLoading, error: mvpError } = useAsync(() => getMvpQuestions(1, 100))
  const mvpItems = mvpPage?.items ?? []

  // 회원 목록 : 회원 관리 탭에 들어올 때마다 불러옴 (다른 탭에서는 요청하지 않음)
  const {
    data: members,
    loading: membersLoading,
    error: membersError,
    setData: setMembers,
  } = useAsync(
    () => (tab === 'members'
      ? getAllUser(1, 100).then(({ items }) => items.map((user) => ({
          id: user.id,
          nickname: user.nickname,
          email: user.email,
          status: user.state.toLowerCase(), // 'active' | 'blocked' | 'withdrawn'
        })))
      : Promise.resolve([])),
    [tab],
  )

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

  // 회원이 작성한 글 불러오기 : 회원 · 탭 · 페이지가 바뀔 때마다 (늦게 온 이전 응답은 훅이 무시)
  const {
    data: activity,
    loading: activityLoading,
    error: activityError,
    reload: reloadActivity,
  } = useAsync(
    () => {
      if (!viewMember) return Promise.resolve(null)
      const load = activityTab === 'questions' ? getUserQuestions : getUserAnswers
      return load(viewMember.id, { page: activityPage, size: ACTIVITY_PAGE_SIZE })
    },
    [viewMember?.id, activityTab, activityPage],
  )
  const activityItems = activity?.items ?? []
  const activityTotal = activity?.total ?? 0

  const openMemberActivity = (member) => {
    setViewMember(member)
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

  // 회원 검색
  const filteredMembers = useMemo(
    () =>
      (members ?? []).filter((m) =>
        `${m.nickname} ${m.email}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [members, search],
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

  // 회원 정지 및 정지 해제 : 서버에 반영한 뒤 목록에서 그 회원의 상태만 바꿈 (목록 전체를 다시 부르지 않음)
  const toggleMember = async () => {
    if (!selectedMember || togglingMember) return

    const isActive = selectedMember.status === 'active'
    setTogglingMember(true)
    try {
      await (isActive ? blockUser(selectedMember.id) : unblockUser(selectedMember.id))
      setMembers(
        members.map((m) =>
          m.id === selectedMember.id
            ? { ...m, status: isActive ? 'blocked' : 'active' }
            : m,
        ),
      )
      setNotice(isActive ? '회원을 정지했습니다.' : '회원 정지를 해제했습니다.')
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setTogglingMember(false)
      setSelectedMember(null)
    }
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
          { value: 'members', label: '회원 관리' },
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
      {tab === 'members' && (
        <>
          <Card
            title="회원 관리"
            extra={
              <span className={styles.muted}>
                총 {membersLoading ? '-' : filteredMembers.length}명
              </span>
            }
            className={styles.panel}
          >
            <div className={styles.toolbar}>
              <div className={styles.search}>
                <Input
                  placeholder="닉네임 또는 이메일 검색"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.memberList}>
                {membersLoading ? (
                    <p className={styles.empty}>회원 목록을 불러오는 중입니다.</p>
                ) : membersError ? (<p className={styles.empty}>{getErrorMessage(membersError)}</p>)
                : (<>
                    {filteredMembers.map((m) => (
                        <div className={styles.memberRow} key={m.id}>
                        <div className={styles.memberInfo}>
                            <BugAvatar level={m.id} />

                            <div>
                            <strong>
                                <button
                                type="button"
                                className={styles.memberLink}
                                onClick={() => openMemberActivity(m)}
                                aria-label={`${m.nickname} 회원이 작성한 질문과 답변 보기`}
                                >
                                {m.nickname}
                                </button>
                            </strong>
                            <span>
                                {m.email} · 회원 번호 {m.id}
                            </span>
                            </div>
                        </div>

                        <Badge variant={m.status === 'withdrawn' ? 'unsolved' : m.status}>
                            {m.status === 'active' ? '정상' : m.status === 'blocked' ? '정지' : '탈퇴'}
                        </Badge>

                        {m.status !== 'withdrawn' && (
                        <Button
                            size="sm"
                            variant={
                            m.status === 'active' ? 'danger' : 'lime'
                            }
                            onClick={() => setSelectedMember(m)}
                        >
                            {m.status === 'active' ? '회원 정지' : '정지 해제'}
                        </Button>
                        )}
                        </div>
                    ))}

                    {filteredMembers.length === 0 && (
                        <p className={styles.empty}>
                        검색 결과가 없습니다.
                        </p>
                    )}
                </>) }              
            </div>
          </Card>

          {/* 회원 닉네임을 누르면 보이는 '작성한 질문 · 답변' */}
          {viewMember && (
            <Card
              title={`${viewMember.nickname} 회원이 작성한 글`}
              extra={
                <Button size="sm" variant="secondary" onClick={() => setViewMember(null)}>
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
              ) : activityError ? (
                <p className={styles.empty}>
                  작성한 글을 불러오지 못했어요.{' '}
                  <Button size="sm" variant="secondary" onClick={reloadActivity}>
                    다시 시도
                  </Button>
                </p>
              ) : activityItems.length === 0 ? (
                <p className={styles.empty}>
                  작성한 {activityTab === 'questions' ? '질문' : '답변'}이 없습니다.
                </p>
              ) : (
                <>
                  <p className={styles.muted}>
                    총 {activityTotal}건
                  </p>
                  <ul className={styles.activityList}>
                    {activityTab === 'questions'
                      ? activityItems.map((q) => (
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
                      : activityItems.map((a) => (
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
                      totalPages={Math.max(1, Math.ceil(activityTotal / ACTIVITY_PAGE_SIZE))}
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
              .filter((m) =>
                `${m.title} ${m.nickname}`
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              )
              .map((m) => (
                <article className={styles.mvpItem} key={m.id}>
                <div className={styles.mvpTop}>
                <Badge variant="mvp">MVP</Badge>
                </div>

                  <h3>{m.title}</h3>
                  <p>{m.content}</p>

                  <div className={styles.mvpBottom}>

                    <Link
                    to={`/questions/${m.id}`} className={styles.activityTitle}>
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
        open={Boolean(selectedMember)}
        title={
          selectedMember?.status === 'active'
            ? '회원을 정지할까요?'
            : '회원 정지를 해제할까요?'
        }
        message={
          selectedMember
            ? `${selectedMember.nickname} 회원의 상태를 변경합니다.`
            : ''
        }
        confirmText={
          selectedMember?.status === 'active' ? '정지' : '해제'
        }
        danger={selectedMember?.status === 'active'}
        loading={togglingMember}
        onClose={() => setSelectedMember(null)}
        onConfirm={toggleMember}
      />
    </div>
  )
}