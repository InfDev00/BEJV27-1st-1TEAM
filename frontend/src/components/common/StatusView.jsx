import Button from './Button'
import BugMark from './BugMark'
import styles from './StatusView.module.css'

// ── 목록 영역의 상태별 표시 (와이어프레임 "상태별 화면" A · B · C) ──
// 데이터를 불러오는 모든 화면에서 재사용 (질문 목록, MVP, 활동 내역, 답변, 관리자 목록 …)

/** A. 로딩 중 : 항목 모양 블록 (count 개) */
export function LoadingSkeleton({ count = 3 }) {
  return (
    <div className={styles.skeletonList} aria-busy="true" aria-label="불러오는 중">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={styles.skeletonItem}>
          <div className={styles.bar} style={{ width: '30%' }} />
          <div className={styles.bar} style={{ width: '75%', height: 16 }} />
          <div className={styles.bar} style={{ width: '50%' }} />
        </div>
      ))}
    </div>
  )
}

/** B. 결과 없음 : 흐린 벌레 + 안내 + 버튼들(children) — 에러가 아님 */
export function EmptyState({ title, description, children, showMark = true }) {
  return (
    <div className={styles.box}>
      {showMark && <BugMark size={56} color="var(--color-border-strong)" />}
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}

/** C. 에러 : 빨간 안내 + [다시 시도] */
export function ErrorState({ message = '불러오지 못했어요', description = '잠시 후 다시 시도해 주세요', onRetry }) {
  return (
    <div className={`${styles.box} ${styles.errorBox}`} role="alert">
      <p className={`${styles.title} ${styles.errorTitle}`}>{message}</p>
      {description && <p className={styles.description}>{description}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  )
}
