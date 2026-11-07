import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Input from '../components/common/Input'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import { QUESTION_TYPES, BODY_PARTS } from '../constants'
import { createQuestion, getQuestion, updateQuestion } from '../api/questionApi'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import styles from './QuestionWritePage.module.css'

// ── 질문 작성 · 질문 수정 (같은 화면을 함께 사용) ──
//   /questions/new                  → 질문 작성
//   /questions/:questionId/edit     → 질문 수정 : 기존 내용을 불러와 채우고, 작성자 본인(또는 관리자)만 들어올 수 있음

// 부위 선택에 따라 노출할 운동 기구 목록. 사진은 추후 equipment.image 경로를 추가해 연결합니다.
const EQUIPMENT_BY_PART = {
  '어깨': ['덤벨', '바벨', '숄더 프레스 머신', '사이드 레터럴 레이즈 머신', '케이블 머신', '스미스 머신'],
  '복근(코어)': ['복근 운동 머신', '케이블 머신', 'AB 롤아웃', '로만 체어', '짐볼', '매트'],
  '가슴': ['벤치 프레스', '덤벨', '스미스 머신', '체스트 프레스 머신', '펙덱 플라이 머신', '케이블 머신'],
  '팔(이두/삼두)': ['덤벨', '바벨', '케이블 머신', '암 컬 머신', '딥스 머신', 'EZ바'],
  '등': ['랫 풀다운 머신', '시티드 로우 머신', '바벨', '덤벨', '풀업 바', '케이블 머신'],
  '하체': ['레그 프레스', '레그 익스텐션 머신', '레그 컬 머신', '스쿼트 랙', '덤벨', '힙 어브덕션 머신'],
}

const MAX_CONTENT_LENGTH = 2000

export default function QuestionWritePage() {
  const navigate = useNavigate()
  const { questionId } = useParams()
  const isEdit = Boolean(questionId) // 주소에 질문 번호가 있으면 수정 화면
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()

  const [questionType, setQuestionType] = useState('body')
  const [bodyParts, setBodyParts] = useState(['가슴'])
  const [selectedEquipment, setSelectedEquipment] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [showCancel, setShowCancel] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // 수정 화면 : 기존 질문을 불러오는 상태 ('loading' | 'ready' | 'error' | 'notfound')
  const [loadStatus, setLoadStatus] = useState(isEdit ? 'loading' : 'ready')
  const [reloadCount, setReloadCount] = useState(0)
  const isEtc = questionType === 'etc'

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
        const etc = !(question.bodyParts?.length > 0) // 부위가 없으면 기타(유산소 · 식단) 질문
        setQuestionType(etc ? 'etc' : 'body')
        setBodyParts(etc ? [] : question.bodyParts)
        setSelectedEquipment(etc ? '' : question.exercises?.[0] ?? '')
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

  const equipmentOptions = useMemo(() => {
    const related = bodyParts.flatMap((part) => EQUIPMENT_BY_PART[part] || [])
    // 수정 화면 : 예전에 고른 기구가 목록에 없어도 선택된 채로 보이게 함
    const current = selectedEquipment && selectedEquipment !== '기구 없음' ? [selectedEquipment] : []
    return [...new Set([...related, ...current]), '기구 없음']
  }, [bodyParts, selectedEquipment])

  const toggleBodyPart = (part) => {
    const next = bodyParts.includes(part)
      ? bodyParts.filter((item) => item !== part)
      : [...bodyParts, part]
    const nextEquipment = [...new Set(next.flatMap((item) => EQUIPMENT_BY_PART[item] || [])), '기구 없음']
    setBodyParts(next)
    if (selectedEquipment && !nextEquipment.includes(selectedEquipment)) setSelectedEquipment('')
  }

  const changeQuestionType = (value) => {
    setQuestionType(value)
    setMessage('')
    if (value === 'etc') {
      setBodyParts([])
      setSelectedEquipment('')
    } else {
      setBodyParts((current) => current.length ? current : ['가슴'])
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    if (!title.trim() || !content.trim()) {
      setMessage('질문 제목과 내용을 입력해 주세요.')
      return
    }
    if (!isEtc && bodyParts.length === 0) {
      setMessage('궁금한 운동 부위를 하나 이상 선택해 주세요.')
      return
    }
    if (!isEtc && !selectedEquipment) {
      setMessage('궁금한 운동 기구를 선택해 주세요. 기구가 없다면 ‘기구 없음’을 선택해 주세요.')
      return
    }

    setSubmitting(true)
    setMessage('')
    const payload = {
      type: questionType,
      title: title.trim(),
      content: content.trim(),
      category: isEtc ? '기타 (유산소 · 식단)' : bodyParts[0],
      bodyParts: isEtc ? [] : bodyParts,
      exercises: isEtc ? [] : [selectedEquipment],
    }
    try {
      if (isEdit) {
        await updateQuestion(questionId, payload) // 수정 : 실제 백엔드 API (PUT /questions/:id)
        showToast('질문을 수정했어요')
        navigate(`/questions/${questionId}`)
      } else {
        await createQuestion(payload)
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
        <Card title="질문 분류" className={styles.sectionCard}>
          <p className={styles.description}>질문하고 싶은 주제를 선택해 주세요.</p>
          <div className={styles.typeGrid}>
            {QUESTION_TYPES.map((item) => (
              <button
                type="button"
                key={item.value}
                className={`${styles.typeButton} ${questionType === item.value ? styles.active : ''}`}
                onClick={() => changeQuestionType(item.value)}
                aria-pressed={questionType === item.value}
              >
                <span className={styles.typeMark}>{questionType === item.value ? '✓' : item.value === 'body' ? '01' : '02'}</span>
                <span className={styles.typeText}>
                  <strong>{item.label}</strong>
                  <small>{item.value === 'body' ? '어깨 · 가슴 · 등 · 하체 등' : '유산소 · 식단 등 자유 주제'}</small>
                </span>
                <span className={styles.radio} />
              </button>
            ))}
          </div>

          {!isEtc && (
            <div className={styles.selectionArea}>
              <div className={styles.fieldGroup}>
                <div className={styles.fieldHeading}>
                  <label>궁금한 운동 부위</label>
                  <span>복수 선택 가능</span>
                </div>
                <div className={styles.chipList}>
                  {BODY_PARTS.map((part) => (
                    <button
                      type="button"
                      key={part}
                      className={`${styles.chip} ${bodyParts.includes(part) ? styles.chipActive : ''}`}
                      onClick={() => toggleBodyPart(part)}
                      aria-pressed={bodyParts.includes(part)}
                    >
                      {part}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <div className={styles.fieldHeading}>
                  <label>궁금한 운동 기구</label>
                  <span>{bodyParts.length ? '선택한 부위와 관련된 기구' : '먼저 운동 부위를 선택해 주세요'}</span>
                </div>
                {bodyParts.length > 0 ? (
                  <div className={styles.equipmentGrid}>
                    {equipmentOptions.map((equipment, index) => (
                      <button
                        type="button"
                        key={equipment}
                        className={`${styles.equipmentButton} ${selectedEquipment === equipment ? styles.equipmentActive : ''} ${equipment === '기구 없음' ? styles.noEquipment : ''}`}
                        onClick={() => setSelectedEquipment(equipment)}
                        aria-pressed={selectedEquipment === equipment}
                      >
                        <span className={styles.equipmentVisual} aria-hidden="true">
                          {equipment === '기구 없음' ? <span className={styles.noneIcon}>−</span> : <span className={styles.equipmentNumber}>{String(index + 1).padStart(2, '0')}</span>}
                        </span>
                        <span className={styles.equipmentName}>{equipment}</span>
                        <span className={styles.equipmentCheck}>{selectedEquipment === equipment ? '✓' : ''}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className={styles.emptyEquipment}>운동 부위를 선택하면 관련 기구가 표시됩니다.</p>
                )}
                <p className={styles.helper}>해당하는 기구가 없다면 마지막의 ‘기구 없음’을 선택해 주세요.</p>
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
              label={isEtc ? '자유 질문' : '상세 내용'}
              multiline
              rows={8}
              placeholder={isEtc
                ? '유산소, 식단 등 궁금한 내용을 자유롭게 작성해 주세요.'
                : '운동 경험이나 현재 상황, 궁금한 점을 자세히 작성해 주세요.'}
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
        message={isEdit ? '수정한 내용은 저장되지 않습니다.' : '작성 중인 내용은 저장되지 않습니다.'}
        confirmText="나가기"
        danger
        onClose={() => setShowCancel(false)}
        onConfirm={() => { setShowCancel(false); navigate(isEdit ? `/questions/${questionId}` : '/questions') }}
      />
    </main>
  )
}
