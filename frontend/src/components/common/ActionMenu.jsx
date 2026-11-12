import { useEffect, useRef, useState } from 'react'
import styles from './ActionMenu.module.css'

// ── ⋯ 더보기 메뉴 ──
// 버튼을 누르면 아래로 펼쳐지는 작은 메뉴. 바깥 클릭 · Esc 로 닫힘
// label : 버튼 이름 (화면에는 ⋯ 만 보이고, 스크린리더가 읽음)
// items : [{ label, onClick, danger }]  danger 면 빨간 글씨
//
// 열림 상태는 메뉴가 스스로 들고 있음 → 다른 메뉴를 누르면 그 클릭이 '바깥 클릭'이 되어 이 메뉴는 닫힘
// 사용 예 : <ActionMenu label="질문 더보기" items={[{ label: '삭제', onClick: handleDelete, danger: true }]} />
export default function ActionMenu({ label, items }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  // 열려 있을 때만 바깥 클릭 · Esc 감지
  useEffect(() => {
    if (!open) return undefined
    const handleMouseDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerOpen : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span aria-hidden="true">⋯</span>
      </button>
      {open && (
        <ul className={styles.menu} role="menu">
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button"
                role="menuitem"
                className={`${styles.item} ${item.danger ? styles.itemDanger : ''}`}
                onClick={() => {
                  setOpen(false)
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
