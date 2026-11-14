import { useState } from 'react'
import PageContainer from '../layouts/PageContainer'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Badge from '../components/common/Badge'
import Card from '../components/common/Card'
import Chip from '../components/common/Chip'
import Segmented from '../components/common/Segmented'
import Pagination from '../components/common/Pagination'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import BugAvatar from '../components/common/BugAvatar'
import BugMark from '../components/common/BugMark'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import { useToast } from '../contexts/useToast'
import { BODY_PARTS, STATUS_FILTERS } from '../constants'

// ── 공용 컴포넌트 미리보기 (개발 모드에서만 /dev/components) ──
// 팀원이 "어떤 공용 부품이 있고 어떻게 생겼나" 확인하고 복사해 쓰는 용도
// 새 공용 컴포넌트를 만들면 여기에도 예시 추가하기
const row = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }

export default function DevComponentsPage() {
  const [page, setPage] = useState(7)
  const [parts, setParts] = useState(['어깨'])
  const [status, setStatus] = useState('all')
  const [comment, setComment] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { showToast } = useToast()

  const togglePart = (p) => setParts((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))

  return (
    <PageContainer eyebrow="DEV" title="공용 컴포넌트">
      <Card title="Button" extra="variant · size">
        <div style={row}>
          <Button>primary</Button>
          <Button variant="secondary">secondary</Button>
          <Button variant="lime">lime</Button>
          <Button variant="danger">danger</Button>
          <Button variant="dangerFill">dangerFill</Button>
          <Button variant="ghost">ghost</Button>
          <Button size="sm">sm</Button>
          <Button size="lg">lg</Button>
          <Button disabled>disabled</Button>
        </div>
      </Card>

      <Card title="Input" extra="label · hint · error · success · action · multiline">
        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          <Input label="이메일" placeholder="example@bugym.com" success="사용 가능한 이메일입니다" action={<Button variant="lime">중복확인</Button>} />
          <Input label="비밀번호" hint="8~20자 · 영문+숫자" type="password" error="비밀번호는 8자 이상이어야 해요" />
        </div>
        <div style={{ marginTop: 16 }}>
          <Input
            label="추가 코멘트"
            hint="선택 사항"
            multiline
            showCount
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="상황을 자유롭게 적어 주세요"
          />
        </div>
      </Card>

      <Card title="Badge">
        <div style={row}>
          <Badge variant="solved">해결됨</Badge>
          <Badge variant="unsolved">미해결</Badge>
          <Badge variant="mvp">MVP</Badge>
          <Badge variant="hot">인기</Badge>
          <Badge variant="adopted">✓ 채택된 답변</Badge>
          <Badge variant="processing">처리중</Badge>
          <Badge variant="done">완료</Badge>
          <Badge variant="active">정상</Badge>
          <Badge variant="blocked">정지</Badge>
          <Badge>#가슴</Badge>
        </div>
      </Card>

      <Card title="Chip · Segmented" extra={`선택한 부위 : ${parts.join(', ') || '없음'} / 상태 : ${status}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={row}>
            {BODY_PARTS.map((p) => (
              <Chip key={p} selected={parts.includes(p)} onClick={() => togglePart(p)}>
                {p}
              </Chip>
            ))}
          </div>
          <Segmented size="sm" options={STATUS_FILTERS} value={status} onChange={setStatus} ariaLabel="해결 상태" />
        </div>
      </Card>

      <Card title="Avatar · Mark">
        <div style={row}>
          <BugAvatar level={2} />
          <BugAvatar level={5} size={48} />
          <BugMark size={40} />
          <BugMark size={40} color="var(--color-border-strong)" />
        </div>
      </Card>

      <Card title="Modal · ConfirmDialog · Toast">
        <div style={row}>
          <Button variant="secondary" onClick={() => setModalOpen(true)}>모달 열기</Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>삭제 확인 열기</Button>
          <Button variant="lime" onClick={() => showToast('임시 저장했어요')}>토스트</Button>
          <Button variant="ghost" onClick={() => showToast('삭제에 실패했어요', 'error')}>에러 토스트</Button>
        </div>
      </Card>

      <Card title={`Pagination (${page} / 12)`}>
        <Pagination page={page} totalPages={12} onChange={setPage} />
      </Card>

      <Card title="StatusView">
        <LoadingSkeleton count={2} />
        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', marginTop: 16 }}>
          <EmptyState title="조건에 맞는 질문이 없어요" description="검색어나 필터를 바꾸거나, 직접 질문해 보세요">
            <Button variant="secondary">조건 초기화</Button>
            <Button>+ 질문하기</Button>
          </EmptyState>
          <ErrorState message="질문 목록을 불러오지 못했어요" onRetry={() => {}} />
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="신고하기"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>취소</Button>
            <Button variant="dangerFill" size="sm" onClick={() => setModalOpen(false)}>신고하기</Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>모달 내용 자리 (사유 선택 등)</p>
      </Modal>
      <ConfirmDialog
        open={confirmOpen}
        title="이 질문을 삭제할까요?"
        message="삭제하면 되돌릴 수 없어요."
        confirmText="삭제"
        danger
        onConfirm={() => {
          setConfirmOpen(false)
          showToast('삭제했어요')
        }}
        onClose={() => setConfirmOpen(false)}
      />
    </PageContainer>
  )
}
