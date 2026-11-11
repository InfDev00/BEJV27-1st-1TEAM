import styles from './HousingRoom.module.css'

// ── 홈짐 방 화면 ──
// 받은 아이템을 카테고리별 고정 위치에 배치
//   벽지 : 전체 배경 / 바닥 : 아래 30% / 운동기구 : 바닥 위 뒤쪽에 나란히 / 알 : 가운데 맨 앞 (주인공)
// 부모가 flex column 이면 남은 높이를 채움
// 폭과 관계없이 같은 배치 (알 가운데 · 기구 왼쪽)
// items : 방에 놓을 아이템 배열 (category 로 위치 결정)
// size  : 'sm' | 'lg' (최소 높이)
// className : 바깥에서 크기를 덧씌울 때 (예: 팝업에서 화면 높이 비례)
//

// 아이템 이미지를 배경으로 (이미지가 없으면 CSS 기본색)
const bg = (item) => (item?.imgUrl ? { backgroundImage: `url(${item.imgUrl})` } : undefined)

export default function HousingRoom({ items = [], size = 'lg', className = '' }) {
  const wallpaper = items.find((item) => item.category === 'WALLPAPER')
  const floor = items.find((item) => item.category === 'FLOOR')
  const machines = items.filter((item) => item.category === 'MACHINE')
  const egg = items.find((item) => item.category === 'EGG')

  return (
    <div className={`${styles.room} ${styles[size]} ${className}`}>
      {/* 벽지 이미지가 없으면 기본 흰 벽 */}
      <div className={styles.wall} style={bg(wallpaper)} />
      {/* 바닥 : 장착했을 때만 아래쪽에 깔림 (이미지가 없으면 기본 회색) */}
      {floor && <div className={styles.floor} style={bg(floor)} />}
      {/* 운동기구 : 알 뒤쪽 */}
      {machines.length > 0 && (
        <div className={styles.machines}>
          {machines.map((machine) => (
            <div key={machine.id} className={styles.machine} style={bg(machine)} role="img" aria-label={machine.name} />
          ))}
        </div>
      )}
      {/* 알 : 가운데 맨 앞 */}
      {egg && <div className={styles.egg} style={bg(egg)} role="img" aria-label={egg.name} />}
    </div>
  )
}
