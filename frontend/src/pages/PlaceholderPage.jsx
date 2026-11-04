import PageContainer from '../layouts/PageContainer'
import { EmptyState } from '../components/common/StatusView'

// ── 아직 안 만든 페이지 자리 ──
// 라우팅이 먼저 연결돼 있어야 담당자가 각자 페이지를 채워 넣을 수 있음
// 담당자는 router.jsx 에서 PlaceholderPage 를 자기 페이지 컴포넌트로 바꾸면 됨
// wbs : 노션 WBS 번호 (예 : '5.3'), wireframe : 와이어프레임 파일 번호
export default function PlaceholderPage({ eyebrow, title, wbs, wireframe }) {
  const info = [wbs && `WBS ${wbs}`, wireframe && `와이어프레임 ${wireframe}`].filter(Boolean).join(' · ')
  return (
    <PageContainer eyebrow={eyebrow} title={title}>
      <EmptyState title="준비 중인 페이지예요" description={info || undefined} />
    </PageContainer>
  )
}
