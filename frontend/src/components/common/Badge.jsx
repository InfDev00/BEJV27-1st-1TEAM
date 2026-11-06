import styles from "./Badge.module.css";

// ── 상태 뱃지 / 태그 ──
// 와이어프레임에서 쓰는 모든 작은 라벨을 여기서 통일
//   solved      해결됨 (라임 채움)        unsolved  미해결 (회색 테두리)
//   mvp         MVP (라임 테두리)         hot       인기 (주황 글씨)
//   adopted     ✓ 채택된 답변 (라임 채움)
//   processing  처리중 (주황)             done      완료 (라임 테두리)
//   active      정상 (회색)               blocked   정지 (빨강)
//   tag         #태그 (회색 칩)
//
// 사용 예 : <Badge variant="solved">해결됨</Badge>   <Badge variant="tag">#가슴</Badge>
export default function Badge({ variant = "tag", children }) {
  return (
    <span className={`${styles.badge} ${styles[variant]}`}>{children}</span>
  );
}
