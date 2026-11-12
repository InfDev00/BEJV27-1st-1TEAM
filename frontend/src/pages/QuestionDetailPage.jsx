import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Input from '../components/common/Input'
import BugAvatar from '../components/common/BugAvatar'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import styles from './QuestionDetailPage.module.css'
import { acceptAnswer, createAnswer, deleteAnswer, deleteQuestion, getQuestion, getAnswers, toggleLike, toggleMvp, updateAnswer } from '../api/questionApi'
import { createReport } from '../api/reportApi'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import { formatDate, formatDateTime } from '../utils/formatDate'
import { useAsync } from '../hooks/useAsync'
import Pagination from '../components/common/Pagination'

// 답변 한 페이지 개수
const ANSWER_PAGE_SIZE = 10

// ── 질문 상세 (와이어프레임 08) ──
// 주소의 질문 번호(/questions/:questionId)로 질문 한 건을 불러와서 보여줌
//   USE_MOCK = true  → 가짜 서버(mockServer)에서 받아옴
//   USE_MOCK = false → 진짜 백엔드 API 에서 받아옴 (이 파일은 그대로, api/questionApi.js 만 사용)
// 해결됨 / 미해결 : 채택된 답변이 있으면 해결됨 (목록과 같은 규칙)
// 조회수 : 백엔드가 상세 조회 요청을 받을 때 올려서 내려줌 → 여기서는 받은 값을 보여주기만 함

export default function QuestionDetailPage() {
  const { questionId } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()

  // 불러온 결과 : id 가 현재 주소의 질문 번호와 다르면 "불러오는 중"
  const [state, setState] = useState({ id: null, question: null, error: null })
  const [reloadCount, setReloadCount] = useState(0)
  const [answer, setAnswer] = useState('')
  const [editingAnswer, setEditingAnswer] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [savingAnswer, setSavingAnswer] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  // 신고 대상 : null(닫힘) 또는 { type: 'question' | 'answer', id }
  const [reportTarget, setReportTarget] = useState(null)
  const [reporting, setReporting] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [answerDeleteTarget, setAnswerDeleteTarget] = useState(null) // 삭제 확인 중인 답변 번호
  const [notice, setNotice] = useState('')
  // 열려 있는 ... 메뉴 (질문: 'question', 답변: 'answer-답변id', 없으면 null) — 한 번에 하나만 열림
  const [openMenu, setOpenMenu] = useState(null)

  const requestRef = useRef(null)

  useEffect(() => {
    let ignore = false
    const key = `${questionId}-${reloadCount}`
  
    if (requestRef.current?.key !== key) {
      requestRef.current = {
        key,
        promise: getQuestion(questionId),
      }
    }
  
    requestRef.current.promise
      .then((question) => {
        if (!ignore) {
          setState({ id: questionId, question, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setState({ id: questionId, question: null, error })
        }
      })
  
    return () => {
      ignore = true
    }
  }, [questionId, reloadCount])

  // 바깥 클릭 · Esc 로 ... 메뉴 닫기
  useEffect(() => {
    if (openMenu === null) return undefined
    const handleMouseDown = (e) => {
      if (!e.target.closest(`[data-menu-id="${openMenu}"]`)) setOpenMenu(null)
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openMenu])

  const refresh = () => setReloadCount((n) => n + 1)
  const loading = state.id !== questionId
  const question = state.question
  const hasAcceptedAnswer = Boolean(question?.solved)

  // ── 답변 목록 (페이지 단위) ──
  const [page, setAnswerPage] = useState(1)
  const {
    data: answersPage,
    error: answersError,
    reload: reloadAnswers,
  } = useAsync(() => getAnswers(questionId, page, ANSWER_PAGE_SIZE), [questionId, page])
  const answers = answersPage?.items ?? []
  const answerTotal = answersPage?.total ?? question?.answerCount ?? 0
  const answerTotalPages = Math.max(1, Math.ceil(answerTotal / ANSWER_PAGE_SIZE))

  // 보고 싶은 페이지로 이동 (지금 페이지면 같은 페이지를 다시 불러옴)
  const showAnswerPage = (next) => (next === page ? reloadAnswers() : setAnswerPage(next))

  // 수정 · 삭제 가능한 사람 : 작성자 본인 또는 관리자
  // (화면 표시용 — 실제 수정·삭제 권한 검사는 백엔드에서 반드시 해야 함)
  const isMine = (authorId) => user !== null && user.id === authorId
  const canManage = (authorId) => isAdmin || isMine(authorId)
  const canManageQuestion = canManage(question?.authorId)
  const canAccept = isMine(question?.authorId) // 채택은 질문 작성자 본인만 (BE 와 같은 규칙)
  const showError = (error) => showToast(getErrorMessage(error), 'error')

  // 수정 · 삭제 시도 : 작성자 본인이 아니면 알림만 띄우고 실행하지 않음
  // (화면에서 막는 것이므로 실제 권한 검사는 백엔드에서 반드시 해야 함)
  const handleQuestionEdit = () => {
    if (!canManageQuestion) return showToast('작성자 본인이 아니라면 수정할 수 없습니다.', 'error')
    navigate(`/questions/${question.questionId}/edit`) // 작성 화면을 수정 모드로 열기
  }

  const handleQuestionDelete = () => {
    if (!canManageQuestion) return showToast('작성자 본인이 아니라면 삭제할 수 없습니다.', 'error')
    setShowDelete(true)
  }

  // 답변 : 작성자 본인 또는 관리자만 가능, 단 채택된 답변은 수정 · 삭제 불가
  const getAnswerBlockMessage = (item, action) => {
    if (!canManage(item.authorId)) return `작성자 본인이 아니라면 ${action}할 수 없습니다.`
    if (item.accepted) return `채택된 답변은 ${action}할 수 없습니다.`
    return ''
  }

  const handleAnswerEdit = (item) => {
    const blocked = getAnswerBlockMessage(item, '수정')
    if (blocked) return showToast(blocked, 'error')
  
    setEditingAnswer(item.answerId)
    setEditContent(item.content)
    setOpenMenu(null)
  }

  const handleSaveAnswer = async () => {
    const content = editContent.trim()
    if (!content || savingAnswer || editingAnswer === null) return
  
    setSavingAnswer(true)
  
    try {
      await updateAnswer(questionId, editingAnswer, content)
  
      setEditingAnswer(null)
      setEditContent('')
      showToast('답변을 수정했어요')
      reloadAnswers()
    } catch (error) {
      showError(error)
    } finally {
      setSavingAnswer(false)
    }
  }

  const handleAnswerDelete = (item) => {
    const blocked = getAnswerBlockMessage(item, '삭제')
    if (blocked) return showToast(blocked, 'error')
    setAnswerDeleteTarget(item.answerId) // 확인 창을 띄움
  }

  // 질문 삭제 확정 : 서버에서 지우고 질문 목록으로 이동
  const confirmDeleteQuestion = async () => {
    if (deleting) return
    setDeleting(true)
    try {
      await deleteQuestion(question.questionId)
      showToast('질문을 삭제했어요')
      navigate('/questions', { replace: true })
    } catch (error) {
      setShowDelete(false)
      showError(error)
    } finally {
      setDeleting(false)
    }
  }

  // 답변 삭제 확정 : 서버에서 지우고 답변 목록을 다시 불러옴
  const confirmDeleteAnswer = async () => {
    if (deleting || answerDeleteTarget === null) return
    setDeleting(true)
    try {
      await deleteAnswer(questionId, answerDeleteTarget)
      setAnswerDeleteTarget(null)
      showToast('답변을 삭제했어요')
      // 페이지의 마지막 한 개를 지웠으면 앞 페이지로 (빈 페이지가 보이지 않게)
      showAnswerPage(answers.length === 1 && page > 1 ? page - 1 : page)
    } catch (error) {
      setAnswerDeleteTarget(null)
      showError(error)
    } finally {
      setDeleting(false)
    }
  }

  // 신고 : 접수하면 관리자 페이지 '신고 관리'에 쌓임 (신고 대상의 작성자 · 제목은 서버가 찾아서 저장)
  const openReport = (type, id) => {
    setReportTarget({ type, id })
  }

  const handleSubmitReport = async () => {
    if (!reportTarget || reporting) return
    setReporting(true)
    try {
      await createReport({ targetType: reportTarget.type, targetId: reportTarget.id, reason: '기타' })
      setReportTarget(null)
      setNotice('신고가 접수되었습니다. 관리자가 확인 후 처리합니다.')
    } catch (error) {
      showError(error)
    } finally {
      setReporting(false)
    }
  }

  // 좋아요 : 서버가 돌려준 값(liked, likeCount)으로 화면을 바꿈
  const handleToggleLike = async () => {
    try {
      const result = await toggleLike(question.questionId, { liked: question.liked, likeCount: question.likeCount })
      setState((prev) => ({ ...prev, question: { ...prev.question, ...result } }))
    } catch (error) {
      showError(error)
    }
  }

  const handleToggleMvp = async () => {
    try {
      const result = await toggleMvp(question.questionId, question.mvp)
      setState((prev) => ({ ...prev, question: { ...prev.question, mvp: result.mvp } }))
      setNotice(result.mvp ? 'MVP로 선정되었습니다.' : 'MVP 선정이 취소되었습니다.')
    } catch (error) {
      showError(error)
    }
  }

  const handleSubmitAnswer = async (e) => {
    e.preventDefault()
    const content = answer.trim()
    if (!content || submitting) return
    setSubmitting(true)
    try {
      await createAnswer(question.questionId, content)
      setAnswer('')
      setNotice('답변이 등록되었습니다.')
      // 새 답변은 맨 뒤에 붙으므로 마지막 페이지로 이동
      showAnswerPage(Math.ceil((answerTotal + 1) / ANSWER_PAGE_SIZE))
    } catch (error) {
      showError(error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleAcceptAnswer = async (answerId) => {
    // 한 번 채택된 답변이 있으면 다른 답변으로 변경하거나 채택을 취소할 수 없습니다.
    if (hasAcceptedAnswer) return
    // 채택은 질문 작성자 본인만 가능 (화면에서 막는 것 — 실제 권한 검사는 백엔드에서 함)
    if (!canAccept) {
      return showToast('질문 작성자 본인만 답변을 채택할 수 있습니다.', 'error')
    }
    try {
      await acceptAnswer(question.questionId, answerId)
      setNotice('답변을 채택했습니다. 채택된 답변은 목록 최상단에 표시됩니다.')
      // 해결됨으로 바꾸고, 채택된 답변이 맨 앞에 오는 1페이지로 이동 (질문은 다시 부르지 않음 → 조회수 그대로)
      setState((prev) => ({ ...prev, question: { ...prev.question, solved: true } }))
      showAnswerPage(1)
    } catch (error) {
      showError(error)
    }
  }

  // ... 버튼 + 펼쳐지는 메뉴 (items : [{ label, onClick, danger }])
  const renderMoreMenu = (menuId, label, items) => {
    const open = openMenu === menuId
    return (
      <div className={styles.moreWrap} data-menu-id={menuId}>
        <button
          type="button"
          className={`${styles.moreTrigger} ${open ? styles.moreTriggerOpen : ''}`}
          onClick={() => setOpenMenu(open ? null : menuId)}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <span aria-hidden="true">⋯</span>
        </button>
        {open && (
          <ul className={styles.moreMenu} role="menu">
            {items.map((item) => (
              <li key={item.label} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={`${styles.moreItem} ${item.danger ? styles.moreItemDanger : ''}`}
                  onClick={() => {
                    setOpenMenu(null)
                    item.onClick()
                  }}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  // ── 불러오는 중 · 없는 질문 · 에러 ──
  if (loading) {
    return (
      <main className={styles.page}>
        <LoadingSkeleton count={3} />
      </main>
    )
  }

  if (!question) {
    const notFound = state.error?.response?.status === 404
    return (
      <main className={styles.page}>
        <Link to="/questions" className={styles.breadcrumb}>
          <span>←</span> 질문 목록
        </Link>
        {notFound ? (
          <EmptyState title="존재하지 않는 질문이에요" description="삭제되었거나 잘못된 주소일 수 있어요">
            <Button onClick={() => navigate('/questions')}>질문 목록으로</Button>
          </EmptyState>
        ) : (
          <ErrorState message="질문을 불러오지 못했어요" onRetry={refresh} />
        )}
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <Link to="/questions" className={styles.breadcrumb}>
        <span>←</span> 질문 목록
      </Link>

      <Card className={styles.questionCard}>
        <div className={styles.questionMeta}>
          <div className={styles.badges}>
            {hasAcceptedAnswer
              ? <Badge variant="solved">해결됨</Badge>
              : <Badge variant="unsolved">미해결</Badge>}
            {question.mvp && <Badge variant="mvp">MVP</Badge>}
            <span className={styles.categoryText}>[{question.category}]</span>
          </div>
          <span className={styles.viewInfo}>
            조회 {question.viewCount} · {formatDateTime(question.createdAt)}
          </span>
        </div>

        <h1 className={styles.questionTitle}>{question.title}</h1>

        <div className={styles.author}>
          <BugAvatar level={question.level} size={34} src={question.profileImage} />
          <div className={styles.authorInfo}>
            <strong>{question.nickname}</strong>
            <span>Lv.{question.level}</span>
          </div>
          <div className={styles.authorActions}>
            {renderMoreMenu('question', '질문 더보기', [
              { label: '수정', onClick: handleQuestionEdit },
              { label: '삭제', onClick: handleQuestionDelete, danger: true },
              { label: '신고', onClick: () => openReport('question', question.questionId) },
            ])}
          </div>
        </div>

        {(question.bodyParts?.length > 0 || question.exercises?.length > 0) && (
          <div className={styles.infoPanel}>
            {question.bodyParts?.length > 0 && (
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>부위</span>
                <div className={styles.chips}>
                  {question.bodyParts.map((part) => (
                    <span key={part} className={styles.outlineChip}>{part}</span>
                  ))}
                </div>
              </div>
            )}
            {question.exercises?.length > 0 && (
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>운동기구</span>
                <div className={styles.chips}>
                  {question.exercises.map((exercise) => (
                    <span key={exercise} className={styles.outlineChip}>{exercise}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <p className={styles.questionBody}>{question.content}</p>

        <div className={styles.questionFooter}>
          <button
            type="button"
            className={`${styles.likeButton} ${question.liked ? styles.liked : ''}`}
            onClick={handleToggleLike}
            aria-pressed={question.liked}
            aria-label={question.liked ? '좋아요 취소' : '좋아요'}
          >
            <span aria-hidden="true">{question.liked ? '♥' : '♡'}</span>
            좋아요 · {question.likeCount}
          </button>
          {isAdmin && (
            <Button
              variant={question.mvp ? 'secondary' : 'lime'}
              size="sm"
              onClick={handleToggleMvp}
              aria-pressed={question.mvp}
            >
              {question.mvp ? 'MVP 선정 취소' : 'MVP 선정 (관리자)'}
            </Button>
          )}
        </div>
      </Card>

      <section className={styles.answersSection}>
        <div className={styles.answerHeading}>
          <h2>답변 <span>{answerTotal}개</span></h2>
          {hasAcceptedAnswer && <Badge variant="adopted">채택된 답변 있음</Badge>}
        </div>

        {answersError && (
          <ErrorState message={getErrorMessage(answersError)} onRetry={reloadAnswers} />
        )}

        <div className={styles.answerList}>
          {/* 채택된 답변은 백엔드가 항상 맨 앞(1페이지 첫 번째)으로 정렬해서 내려줌 */}
          {answers.map((item) => (
            <Card key={item.answerId} className={`${styles.answerCard} ${item.accepted ? styles.acceptedCard : ''}`}>
              <div className={styles.answerTop}>
                <div className={styles.author}>
                  <BugAvatar level={item.level} size={34} src={item.profileImage} />
                  <div className={styles.authorInfo}>
                    <strong>{item.nickname}</strong>
                    <span>Lv.{item.level}</span>
                  </div>
                </div>
                <div className={styles.answerTopRight}>
                  {item.accepted && (
                    <div className={styles.acceptedMeta}>
                      <Badge variant="adopted">✓ 채택된 답변</Badge>
                      <span className={styles.answerDate}>{formatDate(item.createdAt)}</span>
                    </div>
                  )}
                  {renderMoreMenu(`answer-${item.answerId}`, '답변 더보기', [
                    { label: '수정', onClick: () => handleAnswerEdit(item) },
                    { label: '삭제', onClick: () => handleAnswerDelete(item), danger: true },
                    { label: '신고', onClick: () => openReport('answer', item.answerId) },
                  ])}
                </div>
              </div>

                {editingAnswer === item.answerId ? (
                <div className={styles.answerForm}>
                    <Input
                    multiline
                    aria-label="답변 수정 내용"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    maxLength={1000}
                    showCount
                    />

                    <div className={styles.formActions}>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setEditingAnswer(null)}
                        disabled={savingAnswer}
                    >
                        취소
                    </Button>

                    <Button
                        size="sm"
                        onClick={handleSaveAnswer}
                        disabled={!editContent.trim() || savingAnswer}
                    >
                        {savingAnswer ? '수정 중...' : '수정 완료'}
                    </Button>
                    </div>
                </div>
                ) : (
                <p className={styles.answerBody}>{item.content}</p>
                )}

              {canAccept && !hasAcceptedAnswer && (
                <div className={styles.answerActions}>
                  <Button variant="lime" size="sm" onClick={() => handleAcceptAnswer(item.answerId)}>
                    답변 채택
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>

        <Pagination page={page} totalPages={answerTotalPages} onChange={setAnswerPage} />
      </section>

      <Card title="답변 작성" className={styles.writeCard}>
        <form onSubmit={handleSubmitAnswer} className={styles.answerForm}>
          <Input
            multiline
            aria-label="답변 내용"
            placeholder="질문에 대한 답변을 작성해 주세요"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={1000}
            showCount
          />
          <div className={styles.formActions}>
            <Button type="submit" disabled={!answer.trim() || submitting}>답변 등록</Button>
          </div>
        </form>
      </Card>

      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <Modal
        open={reportTarget !== null}
        onClose={() => setReportTarget(null)}
        title={reportTarget?.type === 'answer' ? '답변 신고' : '질문 신고'}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setReportTarget(null)}>취소</Button>
            <Button size="sm" onClick={handleSubmitReport} disabled={reporting}>
              {reporting ? '접수 중...' : '신고 접수'}
            </Button>
          </>
        }
      >
      </Modal>

      <ConfirmDialog
        open={showDelete}
        title="질문을 삭제할까요?"
        message="삭제하면 질문과 답변을 다시 확인할 수 없습니다."
        confirmText="삭제"
        danger
        loading={deleting}
        onClose={() => setShowDelete(false)}
        onConfirm={confirmDeleteQuestion}
      />

      <ConfirmDialog
        open={answerDeleteTarget !== null}
        title="답변을 삭제할까요?"
        message="삭제하면 답변을 다시 확인할 수 없습니다."
        confirmText="삭제"
        danger
        loading={deleting}
        onClose={() => setAnswerDeleteTarget(null)}
        onConfirm={confirmDeleteAnswer}
      />
    </main>
  )
}