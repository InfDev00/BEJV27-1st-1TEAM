import styles from './BugAvatar.module.css'

// ── 작성자 · 답변자 벌레 아바타 ──
// 지금은 레벨 숫자를 담은 동그라미 (와이어프레임 기준)
// 확장 단계에서 레벨별 벌레 캐릭터 이미지로 교체 → 이 파일만 바꾸면 모든 화면에 반영
// level : 레벨 숫자 / size : px (기본 36)
//
// 사용 예 : <BugAvatar level={user.level} />
export default function BugAvatar({ level, size = 36 }) {
  return (
    <span className={styles.avatar} style={{ width: size, height: size }} aria-label={level ? `레벨 ${level}` : undefined}>
      {level ? `Lv.${level}` : ''}
    </span>
  )
}
