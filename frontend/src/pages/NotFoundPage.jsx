import { useNavigate } from 'react-router-dom'
import PageContainer from '../layouts/PageContainer'
import Button from '../components/common/Button'
import { EmptyState } from '../components/common/StatusView'

// 라우트 표에 없는 주소로 들어왔을 때 (path: '*')
export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <PageContainer>
      <EmptyState title="페이지를 찾을 수 없어요" description="주소가 바뀌었거나 삭제된 페이지예요">
        <Button onClick={() => navigate('/')}>메인으로</Button>
      </EmptyState>
    </PageContainer>
  )
}
