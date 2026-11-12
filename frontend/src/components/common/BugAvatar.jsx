import styles from './BugAvatar.module.css'

// ── 작성자 · 답변자 벌레 아바타 ──
// 지금은 레벨 숫자를 담은 동그라미 (와이어프레임 기준)
// 확장 단계에서 레벨별 벌레 캐릭터 이미지로 교체 → 이 파일만 바꾸면 모든 화면에 반영
// level    : 레벨 숫자 / size : px (기본 36)
// src      : 프로필 이미지 (장착한 알 · BE author.imgUrl) — 있으면 이미지, 없으면 레벨 숫자
// progress : 0~1 (알 경험치 등) — 넘기면 테두리가 그만큼 채워지는 링, 안 넘기면 기존 테두리
//
// 사용 예 : <BugAvatar level={user.level} src={user.profileImage} />
export default function BugAvatar({ level, size = 36, src, progress }) {
  const content = src ? <img className={styles.image} src={src} alt="" /> : level ? `Lv.${level}` : ''

  if (progress === undefined) {
    return (
      <span className={styles.avatar} style={{ width: size, height: size }} aria-label={level ? `레벨 ${level}` : undefined}>
        {content}
      </span>
    )
  }

  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100)
  return (
    <span
      className={styles.ring}
      style={{ width: size, height: size, '--progress': `${percent}%` }}
      role="img"
      aria-label={`알 경험치 ${percent}%`}
    >
      <span className={styles.ringInner}>{content}</span>
    </span>
  )
}
