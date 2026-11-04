import { useCallback, useMemo, useRef, useState } from 'react'
import { ToastContext } from './toastContext'
import styles from './Toast.module.css'

// ── 토스트 알림 ──
// "임시 저장했어요", "아이템을 장착했어요", "신고가 접수됐어요" 처럼
// 성공을 짧게 알려주고 2.5초 뒤 자동으로 사라지는 메시지
//
// 왜 Provider ?
//   토스트는 화면 맨 아래 한 곳에 떠야 하는데, 띄우는 곳은 여러 페이지·컴포넌트임
//   → 앱 최상단에서 목록을 들고 있고, 어디서든 showToast() 만 부르면 됨
//
// 사용 예 :
// const { showToast } = useToast()
// showToast('임시 저장했어요')
// showToast('삭제에 실패했어요', 'error')

const DURATION = 2500

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const showToast = useCallback((message, type = 'success') => {
    const id = ++idRef.current
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, DURATION)
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* role="status" : 스크린리더가 새 메시지를 읽어줌 */}
      <div className={styles.area} role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`${styles.toast} ${t.type === 'error' ? styles.error : ''}`}>
            {t.type === 'error' ? '!' : '✓'} {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
