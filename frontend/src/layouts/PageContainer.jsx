import styles from './PageContainer.module.css'

// ── 일반 페이지 본문 틀 ──
// 와이어프레임 공통 구조 : 작은 영문 라벨(eyebrow) + 큰 제목 + 오른쪽 버튼 영역
// 최대 폭 1080px, 가운데 정렬
//
// 사용 예 :
// <PageContainer eyebrow="COMMUNITY / Q&A" title="질문 게시판" actions={<Button>+ 질문하기</Button>}>
//   ...본문
// </PageContainer>
export default function PageContainer({ eyebrow, title, actions, children }) {
  return (
    <div className={styles.container}>
      {(eyebrow || title || actions) && (
        <div className={styles.head}>
          <div>
            {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
            {title && <h1 className={styles.title}>{title}</h1>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
