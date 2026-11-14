import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageContainer from '../layouts/PageContainer'
import Button from '../components/common/Button'
import Badge from '../components/common/Badge'
import Segmented from '../components/common/Segmented'
import Pagination from '../components/common/Pagination'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import { getQuestions, deleteQuestion } from '../api/questionApi'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import { PAGE, PAGE_SIZE, SORT_OPTIONS, STATUS_FILTERS } from '../constants'
import { formatTimeAgo } from '../utils/formatDate'
import styles from './QuestionListPage.module.css'

// ── 질문 목록 (와이어프레임 03 · 질문 게시판) ──
// 검색 · 필터 · 정렬 · 페이지 번호를 전부 주소(?status=solved&page=2 …)에 저장
//  → 새로고침 · 뒤로가기를 해도 같은 화면, 주소 복사로 공유도 가능
// 질문 제목을 누르면 /questions/:questionId (질문 상세) 로 이동

export default function QuestionListPage() {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  // ── 주소(?...) → 조건 ──
  const page = Number(searchParams.get('page')) || PAGE
  const status = searchParams.get('status') || 'all'
  const sort = searchParams.get('sort') || 'latest'
  const keyword = searchParams.get('keyword') || ''
  const mvpOnly = searchParams.get('mvp') === '1'

  const [searchText, setSearchText] = useState(keyword)
  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState({ key: '', items: [], total: 0, error: false })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // 조건이 바뀌면 key 가 바뀜 → result.key 와 다르면 "불러오는 중"
  const queryKey = JSON.stringify([page, status, sort, keyword, mvpOnly, reloadCount])
  const loading = result.key !== queryKey

  useEffect(() => {
    let ignore = false // 응답이 늦게 와도 이전 요청 결과로 덮어쓰지 않게

    const params = { page, size: PAGE_SIZE, sort, status }
    if (keyword) params.keyword = keyword
    if (mvpOnly) params.mvp = true

    getQuestions(params)
      .then((data) => {
        if (!ignore) setResult({ key: queryKey, items: data.items, total: data.total, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ key: queryKey, items: [], total: 0, error: true })
      })

    return () => {
      ignore = true
    }
  }, [queryKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── 조건 바꾸기 : 값이 비었거나 기본값이면 주소에서 뺌, 페이지가 아닌 걸 바꾸면 1페이지로 ──
  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    next.delete('category') // 기존 주소에 남아 있는 카테고리 조건도 제거
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === false || value === null || value === undefined) next.delete(key)
      else next.set(key, value === true ? '1' : String(value))
    })
    if (!('page' in changes)) next.delete('page')
    if (next.get('page') === String(PAGE)) next.delete('page')
    if (next.get('status') === 'all') next.delete('status')
    if (next.get('sort') === 'latest') next.delete('sort')
    setSearchParams(next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    updateParams({ keyword: searchText.trim() })
  }

  const resetFilters = () => {
    setSearchText('')
    setSearchParams({})
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteQuestion(deleteTarget)
      showToast('질문을 삭제했어요')
      setDeleteTarget(null)
      setReloadCount((n) => n + 1)
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE))
  const hasCondition = Boolean(keyword || mvpOnly || status !== 'all')

  return (
    <PageContainer
      eyebrow="COMMUNITY / Q&A"
      title="질문 게시판"
      actions={<Button onClick={() => navigate('/questions/new')}>+ 질문하기</Button>}
    >
      {/* 검색 */}
      <form className={styles.searchBar} onSubmit={handleSearch} role="search">
        <input
          className={styles.searchInput}
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="제목이나 내용 키워드로 검색해 보세요"
          aria-label="질문 검색"
        />
        <Button type="submit" size="sm">
          검색
        </Button>
      </form>

      {/* 필터 */}
      <section className={styles.filter} aria-label="필터">
        <div className={styles.filterHead}>
          <h2>필터</h2>
        </div>

        <div className={styles.filterRow}>
          <div className={styles.filterItem}>
            <span className={styles.filterLabel}>해결 상태</span>
            <Segmented
              size="sm"
              ariaLabel="해결 상태"
              options={STATUS_FILTERS}
              value={status}
              onChange={(value) => updateParams({ status: value })}
            />
          </div>


          <label className={styles.check}>
            <input type="checkbox" checked={mvpOnly} onChange={(e) => updateParams({ mvp: e.target.checked })} />
            MVP 질문만
          </label>
        </div>
      </section>

      {/* 개수 + 정렬 */}
      <div className={styles.listHead}>
        <h2 className={styles.count}>
          전체 질문 <span>{loading ? '-' : result.total}</span>
        </h2>
        <div className={styles.sort} role="group" aria-label="정렬">
          <span className={styles.sortLabel}>정렬</span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`${styles.sortButton} ${sort === opt.value ? styles.sortOn : ''}`}
              aria-pressed={sort === opt.value}
              onClick={() => updateParams({ sort: opt.value })}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 목록 : 로딩 · 에러 · 결과 없음 · 정상 */}
      {loading ? (
        <LoadingSkeleton count={5} />
      ) : result.error ? (
        <ErrorState
          message="질문 목록을 불러오지 못했어요"
          description="잠시 후 다시 시도해 주세요"
          onRetry={() => setReloadCount((n) => n + 1)}
        />
      ) : result.items.length === 0 ? (
        <EmptyState
          title="조건에 맞는 질문이 없어요"
          description={hasCondition ? '검색어나 필터를 바꾸거나, 직접 질문을 남겨 보세요' : '첫 질문을 남겨 보세요'}
        >
          {hasCondition && (
            <Button variant="secondary" onClick={resetFilters}>
              조건 초기화
            </Button>
          )}
          <Button onClick={() => navigate('/questions/new')}>+ 질문하기</Button>
        </EmptyState>
      ) : (
        <ul className={styles.list}>
          {result.items.map((item) => {
            return (
              <li key={item.questionId} className={styles.item}>
                <div className={styles.main}>
                  <p className={styles.meta}>
                    {item.nickname} · {formatTimeAgo(item.createdAt)}
                  </p>
                  <div className={styles.badges}>
                    <Badge variant={item.solved ? 'solved' : 'unsolved'}>{item.solved ? '해결됨' : '미해결'}</Badge>
                    {item.mvp && <Badge variant="mvp">MVP</Badge>}
                    {item.category && (
                      <span className={styles.category}>[{item.category}]</span>
                    )}
                  </div>
                  {/* 제목 링크가 행 전체를 덮어서, 행 어디를 눌러도 상세로 이동 */}
                  <Link to={`/questions/${item.questionId}`} className={styles.titleLink}>
                    {item.title}
                  </Link>
                </div>

                <div className={styles.side}>
                  {isAdmin && (
                    <button type="button" className={styles.adminDelete} onClick={() => setDeleteTarget(item.questionId)}>
                      삭제 (관리자)
                    </button>
                  )}
                  <div className={styles.stats}>
                    <div className={`${styles.heart} ${item.liked ? styles.liked : ''}`} aria-label={`좋아요 ${item.likeCount}개`}>
                      <svg viewBox="0 0 48 44" aria-hidden="true">
                        <path d="M24 41 C8 29 3 21 3 14 C3 7.5 8 3 14 3 C18.5 3 22 5.5 24 9 C26 5.5 29.5 3 34 3 C40 3 45 7.5 45 14 C45 21 40 29 24 41 Z" />
                      </svg>
                      <span className={styles.heartText}>
                        <strong>{item.likeCount}</strong>
                      </span>
                    </div>
                    <div className={styles.answerBox} aria-label={`답변 ${item.answerCount}개`}>
                      <strong>{item.answerCount}</strong>
                      <small>답변</small>
                    </div>
                  </div>
                  <span className={styles.views}>조회 {item.viewCount}</span>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {!loading && !result.error && (
        <Pagination page={page} totalPages={totalPages} onChange={(p) => updateParams({ page: p })} />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="이 질문을 삭제할까요?"
        message="삭제하면 질문과 답변을 다시 확인할 수 없어요."
        confirmText="삭제"
        danger
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </PageContainer>
  )
}
