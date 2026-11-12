import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Input from '../components/common/Input'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import { createQuestion, getQuestion, updateQuestion, getTags } from '../api/questionApi'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import { clearDraft, loadDraft, saveDraft } from '../utils/questionDraft'
import { formatDateTime } from '../utils/formatDate'
import styles from './QuestionWritePage.module.css'

// ── 질문 작성 · 질문 수정 (같은 화면을 함께 사용) ──
//   /questions/new                  → 질문 작성
//   /questions/:questionId/edit     → 질문 수정 : 기존 내용을 불러와 채우고, 작성자 본인(또는 관리자)만 들어올 수 있음
// 임시 저장 : 질문 작성 화면에서만 사용 (브라우저에만 저장, utils/questionDraft.js)

const MAX_CONTENT_LENGTH = 2000

export default function QuestionWritePage() {
  const navigate = useNavigate()
  const { questionId } = useParams()
  const isEdit = Boolean(questionId) // 주소에 질문 번호가 있으면 수정 화면
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()

  // 임시 저장한 글이 있으면 처음 화면을 그 내용으로 채움 (질문 작성 화면에 들어올 때 한 번만 읽음, 수정 화면은 제외)
  const [draft] = useState(() => (questionId ? null : loadDraft(user?.id)))
  const [selectedTagId, setSelectedTagId] = useState(draft?.tagId ?? null)
  const [selectedMachineId, setSelectedMachineId] = useState(draft?.machineId ?? null)
  const [title, setTitle] = useState(typeof draft?.title === 'string' ? draft.title : '')
  const [content, setContent] = useState(typeof draft?.content === 'string' ? draft.content : '')
  const [showCancel, setShowCancel] = useState(false)
  const [message, setMessage] = useState(
    draft?.savedAt ? `임시 저장한 글을 불러왔어요. (${formatDateTime(draft.savedAt)} 저장)` : '',
  )
  const [submitting, setSubmitting] = useState(false)
  // 수정 화면 : 기존 질문을 불러오는 상태 ('loading' | 'ready' | 'error' | 'notfound')
  const [loadStatus, setLoadStatus] = useState(isEdit ? 'loading' : 'ready')
  const [reloadCount, setReloadCount] = useState(0)
  const [tags, setTags] = useState(null)

  const selectedTag = tags?.find((tag) => tag.id === selectedTagId)
  const machines = selectedTag?.machines ?? []


  useEffect(() => {
    let cancelled = false

    getTags().then(data => {
        if(!cancelled) setTags(data);
    }).catch(() => {
        if(!cancelled) {
          setTags([]) // 로딩 표시를 끝내기 위해 빈 목록으로
          setMessage('운동부위 정보를 불러오지 못했습니다.');
        }
    })

    return () => {
      cancelled = true
    }
  }, [])

  // ── 수정 화면 : 기존 질문 불러와서 입력칸 채우기 ──
  useEffect(() => {
    if (!isEdit) return undefined
    let ignore = false
    getQuestion(questionId)
      .then((question) => {
        if (ignore) return
        // 작성자 본인 또는 관리자만 수정 가능 (화면에서 막는 것 — 실제 권한 검사는 백엔드에서 반드시 해야 함)
        const canEdit = isAdmin || (user !== null && user.id === question.authorId)
        if (!canEdit) {
          showToast('작성자 본인이 아니라면 수정할 수 없습니다.', 'error')
          navigate(`/questions/${questionId}`, { replace: true })
          return
        }
        setSelectedTagId(question.tagId)
        setSelectedMachineId(question.machineId)
        setTitle(question.title ?? '')
        setContent(question.content ?? '')
        setLoadStatus('ready')
      })
      .catch((error) => {
        if (!ignore) setLoadStatus(error.response?.status === 404 ? 'notfound' : 'error')
      })
    return () => {
      ignore = true
    }
  }, [questionId, reloadCount]) // eslint-disable-line react-hooks/exhaustive-deps

  // 부위 선택 : 같은 부위를 다시 누르면 해제, 부위가 바뀌면 기구 선택은 초기화
  const toggleTag = (id) => {
    setSelectedTagId((prev) => (prev === id ? null : id))
    setSelectedMachineId(null)
  }

  // 임시 저장 : 지금 입력한 내용을 브라우저에 저장 (서버로는 보내지 않음)
  const handleSaveDraft = () => {
    const isEmpty = !title.trim() && !content.trim() && !selectedTagId
    if (isEmpty) {
      setMessage('임시 저장할 내용이 없어요. 제목이나 내용을 먼저 입력해 주세요.')
      return
    }
    const saved = saveDraft(user?.id, {
      tagId: selectedTagId,
      machineId: selectedMachineId,
      title,
      content,
    })
    setMessage(
      saved
        ? `임시 저장했어요. (${formatDateTime(Date.now())}) 다음에 이 화면에 들어오면 이어서 쓸 수 있어요.`
        : '임시 저장에 실패했어요. 브라우저 저장 공간을 확인해 주세요.',
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    if (!title.trim() || !content.trim()) {
      setMessage('질문 제목과 내용을 입력해 주세요.')
      return
    }
    if (!selectedTag) {
      setMessage('궁금한 운동 부위를 선택해 주세요.')
      return
    }
    setSubmitting(true)
    setMessage('')
    const payload = {
      title: title.trim(),
      content: content.trim(),
      tagId: selectedTagId,
      machineId: selectedMachineId,
    }
    try {
      if (isEdit) {
        await updateQuestion(questionId, payload) // 수정 : 실제 백엔드 API (PUT /questions/:id)
        showToast('질문을 수정했어요')
        navigate(`/questions/${questionId}`)
      } else {
        await createQuestion(payload)
        clearDraft(user?.id) // 등록했으니 임시 저장본은 지움
        navigate('/questions')
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        (isEdit ? '질문 수정에 실패했어요. 로그인 상태를 확인해 주세요.' : '질문 등록에 실패했어요. 로그인 상태를 확인해 주세요.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  // ── 수정 화면 : 불러오는 중 · 없는 질문 · 에러 ──
  if (loadStatus !== 'ready') {
    return (
      <main className={styles.page}>
        {loadStatus === 'loading' && <LoadingSkeleton count={3} />}
        {loadStatus === 'notfound' && (
          <ErrorState
            message="존재하지 않는 질문이에요"
            description="삭제되었거나 잘못된 주소일 수 있어요"
            onRetry={() => navigate('/questions')}
          />
        )}
        {loadStatus === 'error' && (
          <ErrorState
            message="질문을 불러오지 못했어요"
            onRetry={() => {
              setLoadStatus('loading')
              setReloadCount((n) => n + 1)
            }}
          />
        )}
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>BUGYM Q&A</p>
          <h1>{isEdit ? '질문 수정' : '질문 작성'}</h1>
          <p>
            {isEdit
              ? '질문 내용을 고쳐서 다시 저장할 수 있어요.'
              : '궁금한 내용을 남기고 운동 경험자들의 답변을 받아보세요.'}
          </p>
        </div>
      </header>

      <form className={styles.form} onSubmit={submit}>
        <Card title="궁금한 운동 부위" className={styles.sectionCard}>
          <p className={styles.description}>궁금한 운동 부위를 하나 선택해 주세요.</p>
          {tags === null ? (
            <LoadingSkeleton count={1} />
          ) : (
            <div className={styles.chipList}>
              {tags.map((tag) => (
                <Button
                  type="button"
                  key={tag.id}
                  className={`${styles.chip} ${selectedTagId === tag.id ? styles.chipActive : ''}`}
                  onClick={() => toggleTag(tag.id)}
                  aria-pressed={selectedTagId === tag.id}
                >
                  {tag.name}
                </Button>
              ))}
            </div>
          )}

          {/* 기구 영역 : 선택한 부위에 연결된 기구가 있을 때만 (기구가 없는 태그면 숨김) */}
          {machines.length > 0 && (
            <div className={styles.selectionArea}>
              <div className={styles.fieldGroup}>
                <div className={styles.fieldHeading}>
                  <label>궁금한 운동 기구</label>
                  <span>선택한 부위와 관련된 기구</span>
                </div>
                <div className={styles.equipmentGrid}>
                  {machines.map((machine) => {
                    const active = selectedMachineId === machine.id
                    return (
                      <button
                        type="button"
                        key={machine.id}
                        className={`${styles.equipmentButton} ${active ? styles.equipmentActive : ''}`}
                        onClick={() => setSelectedMachineId(active ? null : machine.id)}
                        aria-pressed={active}
                        title={machine.content ?? machine.name}
                      >
                        <span className={styles.equipmentVisual} aria-hidden="true">
                          {machine.imgUrl && (
                            <img
                              src={machine.imgUrl}
                              alt=""
                              loading="lazy"
                              onError={(event) => { event.currentTarget.hidden = true }}
                            />
                          )}
                        </span>
                        <span className={styles.equipmentName}>{machine.name}</span>
                        {machine.content && (
                          <span className={styles.equipmentDescription}>{machine.content}</span>
                        )}
                        <span className={styles.equipmentCheck}>{active ? '✓' : ''}</span>
                      </button>
                    )
                  })}
                </div>
                <p className={styles.helper}>기구는 선택하지 않아도 돼요. 선택한 기구를 다시 누르면 해제돼요.</p>
              </div>
            </div>
          )}
        </Card>

        <Card title="질문 내용" className={styles.sectionCard}>
          <div className={styles.contentFields}>
            <Input
              label="질문 제목"
              placeholder="질문을 한눈에 알 수 있도록 제목을 입력해 주세요."
              value={title}
              onChange={(event) => { setTitle(event.target.value); setMessage('') }}
              maxLength={80}
              showCount
            />
            <Input
              label="상세 내용"
              multiline
              rows={8}
              placeholder="운동 경험이나 현재 상황, 궁금한 점을 자세히 작성해 주세요."
              value={content}
              onChange={(event) => { setContent(event.target.value); setMessage('') }}
              maxLength={MAX_CONTENT_LENGTH}
              showCount
            />
            <p className={styles.helper}>구체적인 상황과 궁금한 점을 함께 작성하면 더 정확한 답변을 받을 수 있어요.</p>
          </div>
        </Card>

        <footer className={styles.bottomActions}>
          <div className={styles.messageArea}>
            {message && <span className={styles.message} role="status">{message}</span>}
          </div>
          <div className={styles.actionButtons}>
            <Button variant="secondary" onClick={() => setShowCancel(true)}>취소</Button>
            {!isEdit && (
              <Button variant="lime" onClick={handleSaveDraft} disabled={submitting}>임시 저장</Button>
            )}
            <Button type="submit" disabled={submitting}>
              {isEdit
                ? (submitting ? '수정 중...' : '수정하기')
                : (submitting ? '등록 중...' : '질문 등록하기')}
            </Button>
          </div>
        </footer>
      </form>

      <ConfirmDialog
        open={showCancel}
        title={isEdit ? '수정을 취소할까요?' : '작성을 취소할까요?'}
        message={isEdit ? '수정한 내용이 저장되지 않습니다.' : '임시 저장하지 않은 내용은 저장되지 않습니다.'}
        confirmText="나가기"
        danger
        onClose={() => setShowCancel(false)}
        onConfirm={() => { setShowCancel(false); navigate(isEdit ? `/questions/${questionId}` : '/questions') }}
      />
    </main>
  )
}
