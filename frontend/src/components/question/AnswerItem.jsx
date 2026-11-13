import { useState } from 'react'
import Button from '../common/Button'
import Card from '../common/Card'
import Badge from '../common/Badge'
import Input from '../common/Input'
import BugAvatar from '../common/BugAvatar'
import ActionMenu from '../common/ActionMenu'
import { updateAnswer } from '../../api/questionApi'
import { getErrorMessage } from '../../api/client'
import { useToast } from '../../contexts/useToast'
import { formatDate } from '../../utils/formatDate'
// 질문 상세와 같은 스타일(작성자 · 답변 폼 등)을 함께 쓰므로 페이지 스타일을 그대로 사용
import styles from '../../pages/QuestionDetailPage.module.css'

// ── 답변 카드 한 장 (질문 상세의 답변 목록) ──
// 보기 ↔ 수정 전환과 수정 저장은 이 카드가 스스로 처리 (수정 중 입력해도 카드 하나만 다시 그려짐)
// 삭제 · 신고 · 채택은 확인창 · 페이지 이동이 얽혀 있어서 페이지에서 처리
//
// item        : 답변 (answerId, content, accepted, nickname, level, profileImage, createdAt)
// questionId  : 답변 수정 API 에 필요
// editBlock   : 수정할 수 없는 이유 문구 (없으면 '') — 권한 판단은 페이지가 함
// showAccept  : [답변 채택] 버튼을 보일지
// onAccept · onDelete · onReport : 버튼을 눌렀을 때
// onSaved     : 수정 저장 성공 후 (페이지가 답변 목록을 다시 불러옴)
export default function AnswerItem({ item, questionId, editBlock, showAccept, onAccept, onDelete, onReport, onSaved }) {
  const { showToast } = useToast()
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)

  const startEdit = () => {
    if (editBlock) return showToast(editBlock, 'error')
    setContent(item.content)
    setEditing(true)
  }

  const save = async () => {
    const trimmed = content.trim()
    if (!trimmed || saving) return
    setSaving(true)
    try {
      await updateAnswer(questionId, item.answerId, trimmed)
      setEditing(false)
      showToast('답변을 수정했어요')
      onSaved()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className={`${styles.answerCard} ${item.accepted ? styles.acceptedCard : ''}`}>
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
          <ActionMenu
            label="답변 더보기"
            items={[
              { label: '수정', onClick: startEdit },
              { label: '삭제', onClick: onDelete, danger: true },
              { label: '신고', onClick: onReport },
            ]}
          />
        </div>
      </div>

      {editing ? (
        <div className={styles.answerForm}>
          <Input
            multiline
            aria-label="답변 수정 내용"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
            showCount
          />
          <div className={styles.formActions}>
            <Button variant="secondary" size="sm" onClick={() => setEditing(false)} disabled={saving}>
              취소
            </Button>
            <Button size="sm" onClick={save} disabled={!content.trim() || saving}>
              {saving ? '수정 중...' : '수정 완료'}
            </Button>
          </div>
        </div>
      ) : (
        <p className={styles.answerBody}>{item.content}</p>
      )}

      {showAccept && (
        <div className={styles.answerActions}>
          <Button variant="lime" size="sm" onClick={onAccept}>
            답변 채택
          </Button>
        </div>
      )}
    </Card>
  )
}
