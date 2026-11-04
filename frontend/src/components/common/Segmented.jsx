import styles from './Segmented.module.css'

// ── 하나만 고르는 버튼 묶음 ──
// 질문 목록 해결 상태(전체 / 미해결 / 해결됨), 질문 작성 분류(부위별 / 기타),
// 신고 처리 상태(처리중 / 완료), 정지 기간(7일 / 30일 / 영구) 등
// options  : [{ value, label }]
// value    : 지금 선택된 value
// onChange : (value) => void
// stretch  : true 면 버튼들이 가로를 나눠 가짐
//
// 사용 예 :
// <Segmented value={status} onChange={setStatus}
//   options={[{ value: 'all', label: '전체' }, { value: 'unsolved', label: '미해결' }, { value: 'solved', label: '해결됨' }]} />
export default function Segmented({ options, value, onChange, stretch = false, size = 'md', ariaLabel }) {
  return (
    <div className={`${styles.group} ${stretch ? styles.stretch : ''}`} role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={`${styles.item} ${styles[size]} ${opt.value === value ? styles.on : ''}`}
          aria-pressed={opt.value === value}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
