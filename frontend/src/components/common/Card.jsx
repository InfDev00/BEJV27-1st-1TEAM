import styles from './Card.module.css'

// ── 공용 카드 (와이어프레임의 둥근 어두운 박스) ──
// title   : 카드 왼쪽 위 제목 (없으면 머리줄 생략)
// extra   : 카드 오른쪽 위 (버튼, 회색 설명, 뱃지)
// as      : 바깥 태그 (기본 section)
// padding : false 면 안쪽 여백 없음 (표 · 목록을 꽉 채울 때)
//
// 사용 예 : <Card title="개인정보" extra={<Button variant="secondary">수정</Button>}> ... </Card>
export default function Card({ title, extra, as = 'section', padding = true, className = '', children, ...rest }) {
  const Tag = as // JSX 태그 이름은 대문자로 시작해야 해서 변수로 한 번 받기
  return (
    <Tag className={`${styles.card} ${padding ? styles.padded : ''} ${className}`} {...rest}>
      {(title || extra) && (
        <div className={styles.head}>
          {title && <h2 className={styles.title}>{title}</h2>}
          {extra && <div className={styles.extra}>{extra}</div>}
        </div>
      )}
      {children}
    </Tag>
  )
}
