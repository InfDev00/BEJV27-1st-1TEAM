import styles from './Pagination.module.css'

// ── 공용 페이지네이션 ──
// page       : 현재 페이지 (1부터)
// totalPages : 전체 페이지 수 = Math.ceil(total / size)
// onChange   : 페이지 번호를 눌렀을 때 호출 → 부모가 주소(?page=)를 바꿈
// range      : 한 번에 보여줄 번호 개수 (기본 5)
//
// 이 컴포넌트는 state 가 없음 : 현재 페이지는 부모가 들고 있고, 여기선 그리기 + 클릭 알리기만
// 사용 예 : <Pagination page={page} totalPages={totalPages} onChange={(p) => setParam('page', p)} />
export default function Pagination({ page, totalPages, onChange, range = 5 }) {
  if (totalPages <= 1) return null // 1페이지뿐이면 안 그림

  // 현재 페이지가 가운데 오도록 시작 번호 계산
  // 예) range 5, page 7, totalPages 10 → 5 6 [7] 8 9
  let start = Math.max(1, page - Math.floor(range / 2))
  const end = Math.min(totalPages, start + range - 1)
  start = Math.max(1, end - range + 1) // 끝에 가까울 때 앞쪽으로 당기기

  const pages = []
  for (let p = start; p <= end; p++) pages.push(p)

  return (
    <nav className={styles.pagination} aria-label="페이지 이동">
      <button
        type="button"
        className={styles.item}
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="이전 페이지"
      >
        &lt;
      </button>

      {start > 1 && (
        <>
          <button type="button" className={styles.item} onClick={() => onChange(1)}>
            1
          </button>
          {start > 2 && <span className={styles.ellipsis}>…</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`${styles.item} ${p === page ? styles.active : ''}`}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className={styles.ellipsis}>…</span>}
          <button type="button" className={styles.item} onClick={() => onChange(totalPages)}>
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        className={styles.item}
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="다음 페이지"
      >
        &gt;
      </button>
    </nav>
  )
}
