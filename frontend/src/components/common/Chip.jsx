import styles from './Chip.module.css'

// ── 선택형 칩 (둥근 버튼) ──
// 질문 작성의 부위 선택(여러 개), 기타 분기(유산소 / 식단) 등에서 사용
// selected : 선택됨 → 라임 채움
// onClick  : 누르면 부모가 선택 목록을 바꿈 (이 컴포넌트는 state 없음)
// aria-pressed 로 "눌린 상태"를 스크린리더에도 알려줌
//
// 사용 예 :
// {BODY_PARTS.map((p) => (
//   <Chip key={p} selected={parts.includes(p)} onClick={() => toggle(p)}>{p}</Chip>
// ))}
export default function Chip({ selected = false, children, ...rest }) {
  return (
    <button type="button" className={`${styles.chip} ${selected ? styles.on : ''}`} aria-pressed={selected} {...rest}>
      {children}
    </button>
  )
}
