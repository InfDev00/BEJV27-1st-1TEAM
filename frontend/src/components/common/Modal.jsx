import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import styles from './Modal.module.css'

// ── 공용 모달 ──
// 신고하기, 회원 탈퇴 확인, 회원 정지, 임시 저장 불러오기 등에서 사용
// open     : 보일지 여부 (부모 state)
// onClose  : 닫기 (배경 클릭, Esc, 취소 버튼)
// title    : 제목
// footer   : 아래 버튼 영역 (없으면 생략)
//
// 왜 createPortal ?
//   모달을 <body> 바로 아래에 그려서, 부모 카드의 overflow / z-index 에 잘리지 않게 함
//
// 사용 예 :
// <Modal open={open} onClose={() => setOpen(false)} title="신고하기"
//   footer={<><Button variant="secondary" onClick={close}>취소</Button><Button variant="dangerFill">신고하기</Button></>}>
//   ...내용
// </Modal>
// size     : 'md' (기본 420px) | 'lg' (넓은 내용 · 하우징 꾸미기)
export default function Modal({ open, onClose, title, footer, size = 'md', children }) {
  const dialogRef = useRef(null)
  const onCloseRef = useRef(onClose)

  // 매 렌더링 시 최신으로 갱신. 부모 재렌더링 대비하여 분리
  useEffect(() => { onCloseRef.current = onClose })

  useEffect(() => {
    if (!open) return
    // 열리면 모달로 포커스 이동 (키보드 사용자)
    dialogRef.current?.focus()
    const handleKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.()
    }
    document.addEventListener('keydown', handleKey)
    // 모달 열린 동안 뒤 화면 스크롤 막기
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className={styles.backdrop} onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className={`${styles.dialog} ${styles[size]}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onMouseDown={(e) => e.stopPropagation()} // 안쪽 클릭은 닫히지 않게
      >
        {title && <h2 className={styles.title}>{title}</h2>}
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
