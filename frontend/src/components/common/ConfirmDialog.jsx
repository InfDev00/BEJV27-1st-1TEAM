import Button from './Button'
import Modal from './Modal'

// ── 확인 창 (예 / 아니오) ──
// 삭제, 채택("채택 후에는 취소할 수 없어요"), 작성 취소, MVP 해제 등
// danger   : true 면 확인 버튼이 빨강 (삭제 · 탈퇴처럼 되돌릴 수 없는 일)
// loading  : 요청 중이면 버튼 비활성 (중복 클릭 방지)
//
// 사용 예 :
// <ConfirmDialog open={open} title="이 질문을 삭제할까요?" message="삭제하면 되돌릴 수 없어요."
//   confirmText="삭제" danger onConfirm={handleDelete} onClose={() => setOpen(false)} />
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = '확인',
  cancelText = '취소',
  danger = false,
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={danger ? 'dangerFill' : 'primary'} size="sm" onClick={onConfirm} disabled={loading}>
            {loading ? '처리 중…' : confirmText}
          </Button>
        </>
      }
    >
      {message && <p style={{ margin: 0 }}>{message}</p>}
    </Modal>
  )
}
