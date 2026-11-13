import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageContainer from '../layouts/PageContainer'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Segmented from '../components/common/Segmented'
import Modal from '../components/common/Modal'
import HousingRoom from '../components/housing/HousingRoom'
import HousingEditModal from '../components/housing/HousingEditModal'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import { checkNickname } from '../api/userApi'
import {
  getMyProfile,
  updateMyProfile,
  getHousingItems,
  getMyActivity,
  getMyReports,
  deleteAccount,
} from '../api/myApi'
import { getErrorMessage } from '../api/client'
import styles from './MyPage.module.css'
import { useAsync } from '../hooks/useAsync'
import { PAGE, PAGE_SIZE } from '../constants'
import Pagination from '../components/common/Pagination'

// 활동 내역 탭 (value 는 myApi 의 ACTIVITY_URL 키와 같아야 함)
const ACTIVITY_TABS = [
  { value: 'questions', label: '작성한 질문' },
  { value: 'answers', label: '작성한 답변' },
  { value: 'solvedAnswers', label: '채택된 답변' },
  { value: 'likes', label: '좋아요한 질문' },
]

// 활동 내역이 0건일 때 탭별 안내 문구
const ACTIVITY_EMPTY = {
  questions: { title: '아직 작성한 질문이 없어요', description: '궁금한 걸 골라서 첫 질문을 남겨보세요' },
  answers: { title: '아직 작성한 답변이 없어요', description: '다른 사람의 질문에 답변을 남겨보세요' },
  solvedAnswers: { title: '아직 채택된 답변이 없어요', description: '내 답변이 채택되면 여기에 모여요' },
  likes: { title: '아직 좋아요한 질문이 없어요', description: '마음에 드는 질문에 좋아요를 눌러보세요' },
}

// 마이페이지 (로그인 필요)
export default function MyPage() {
  const { user, logout, updateUser } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // ① 개인정보 조회 · 수정 (② 레벨 · 경험치도 이 profile 데이터를 사용)
  const {
    data: profile,
    error: profileError,
    reload: reloadProfile,
    setData: setProfile,
  } = useAsync(() => getMyProfile(user.id), [user.id])
  const [editing, setEditing] = useState(false)
  const [nickname, setNickname] = useState('')
  const [nicknameMsg, setNicknameMsg] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)

  // 닉네임 중복 확인
  const handleCheckNickname = async () => {
    if (nickname === profile.nickname) return setNicknameMsg({ type: 'success', text: '현재 닉네임이에요' })
    try {
      await checkNickname(nickname)
      setNicknameMsg({ type: 'success', text: '사용 가능한 닉네임이에요' })
    } catch (err) {
      setNicknameMsg({ type: 'error', text: getErrorMessage(err) })
    }
  }

  // 개인정보 저장
  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const updated = await updateMyProfile(user.id, { nickname })
      setProfile(updated)
      updateUser({ nickname: updated.nickname })
      setEditing(false)
      showToast('개인정보를 수정했어요')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  // ③ 하우징 (장착된 방 화면 · 꾸미기 팝업)
  const { data: itemsPage, error: itemsError, reload: reloadItems } = useAsync(getHousingItems)
  const items = itemsPage?.items ?? null
  const [housingOpen, setHousingOpen] = useState(false)

  const equippedItems = items?.filter((item) => item.equipped) ?? []

  // ④ 활동 내역 (탭을 바꿀 때마다 다시 불러옴 · 늦게 온 이전 탭 응답은 훅이 무시)
  const [activityTab, setActivityTab] = useState('questions')
  const [activityPageNum, setActivityPageNum] = useState(PAGE)
  const {
    data: activityPage,
    loading: activityLoading,
    error: activityError,
    reload: reloadActivity,
  } = useAsync(
    () => getMyActivity(user.id, activityTab, { page: activityPageNum, size: PAGE_SIZE }),
    [activityTab, activityPageNum],
  )
  const activityList = activityPage?.items
  const activityTotalPages = Math.ceil((activityPage?.total ?? 0) / PAGE_SIZE)
  // 탭을 바꾸면 1페이지부터
  const handleActivityTab = (tab) => {
    setActivityTab(tab)
    setActivityPageNum(PAGE)
  }
  const isAnswer = activityTab === 'answers' || activityTab === 'solvedAnswers'

  // ⑤ 내 신고 내역
  const [reportPageNum, setReportPageNum] = useState(PAGE)
  const { data: reportsPage, error: reportsError, reload: reloadReports } = useAsync(
    () => getMyReports(user.id, { page: reportPageNum, size: PAGE_SIZE }),
    [user.id, reportPageNum],
  )
  const reports = reportsPage?.items
  const reportTotalPages = Math.ceil((reportsPage?.total ?? 0) / PAGE_SIZE)

  // ⑥ 회원 탈퇴 (확인 모달)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [withdrawing, setWithdrawing] = useState(false)

  // 탈퇴 처리 → 성공하면 로그아웃 후 메인으로
  const handleWithdraw = async () => {
    setWithdrawing(true)
    try {
      await deleteAccount(user.id)
      logout()
      showToast('탈퇴 처리가 완료됐어요')
      navigate('/')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setWithdrawing(false)
    }
  }

  return (
    <PageContainer eyebrow="MY PAGE" title="마이페이지">
      {/* ① 개인정보 (조회 모드 / 수정 모드) */}
      <Card
        title="개인정보"
        extra={
          !editing && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setNickname(profile?.nickname ?? '') // 수정 시작할 때 현재 닉네임으로 채움
                setEditing(true)
              }}
            >
              수정
            </Button>
          )
        }
      >
        {profileError ? (
          <ErrorState message={getErrorMessage(profileError)} onRetry={reloadProfile} />
        ) : !profile ? (
          <LoadingSkeleton count={2} />
        ) : !editing ? (
          <div className={styles.infoRow}>
            <span>이메일</span>
            <strong>{profile.email}</strong>
            <span>닉네임</span>
            <strong>{profile.nickname}</strong>
          </div>
        ) : (
          <div className={styles.editForm}>
            <Input label="이메일" value={profile.email} disabled hint="이메일은 변경할 수 없어요" />
            <Input
              label="닉네임"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value)
                setNicknameMsg({ type: '', text: '' })
              }}
              success={nicknameMsg.type === 'success' ? nicknameMsg.text : undefined}
              error={nicknameMsg.type === 'error' ? nicknameMsg.text : undefined}
              action={<Button variant="lime" size="sm" onClick={handleCheckNickname}>중복확인</Button>}
            />

            <div className={styles.editActions}>
              <Button
                variant="secondary"
                onClick={() => {
                  setEditing(false)
                  setNickname(profile.nickname)
                }}
              >
                취소
              </Button>
              <Button onClick={handleSaveProfile} disabled={saving}>
                저장
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ② 레벨 · 경험치 · 포인트 */}
      <Card title="레벨 · 경험치">
        {!profile ? (
          <LoadingSkeleton count={1} />
        ) : (
          <>
            <div className={styles.expSummary}>
              <Badge variant="active">Lv.{profile.level}</Badge>
              <div className={styles.expBar}>
                <div
                  className={styles.expFill}
                  style={{ width: `${Math.min(100, (profile.exp / profile.nextExp) * 100)}%` }}
                />
              </div>
              <span className={styles.expText}>{profile.exp} / {profile.nextExp} EXP</span>
              <span className={styles.point}>{profile.point.toLocaleString()} P</span>
            </div>
          </>
        )}
      </Card>

      {/* ③ 하우징 (장착된 방 화면 · [꾸미기] → 팝업) */}
      <Card
        title="하우징"
        extra={
          <Button variant="lime" size="sm" onClick={() => setHousingOpen(true)} disabled={!items}>
            꾸미기
          </Button>
        }
      >
        {itemsError ? (
          <ErrorState message={getErrorMessage(itemsError)} onRetry={reloadItems} />
        ) : !items ? (
          <LoadingSkeleton count={2} />
        ) : (
          <HousingRoom items={equippedItems} size="lg" />
        )}
      </Card>

      {/* 하우징 꾸미기 팝업 (메인과 공용) */}
      <HousingEditModal open={housingOpen} onClose={() => setHousingOpen(false)} items={items ?? []} onChange={reloadItems} />

      {/* ④ 활동 내역 (로딩 / 에러 / 0건 / 목록) */}
      <Card title="활동 내역">
        <Segmented size="sm" options={ACTIVITY_TABS} value={activityTab} onChange={handleActivityTab} ariaLabel="활동 내역 분류" />
        <div className={styles.activityBody}>
          {activityLoading && <LoadingSkeleton count={2} />}
          {!activityLoading && activityError && <ErrorState message={getErrorMessage(activityError)} onRetry={reloadActivity} />}
          {!activityLoading && !activityError && activityList?.length === 0 && (
            <EmptyState title={ACTIVITY_EMPTY[activityTab].title} description={ACTIVITY_EMPTY[activityTab].description}>
              {activityTab === 'questions' && (
                <Link to="/questions/new">
                  <Button>+ 질문하기</Button>
                </Link>
              )}
            </EmptyState>
          )}
          {!activityLoading && !activityError && activityList?.length > 0 && (
            <ul className={styles.activityList}>
              {activityList.map((a) => (
                <li key={a.id} onClick={() => navigate(`/questions/${isAnswer ? a.questionId : a.id}`)}>
                  {isAnswer ? a.content : a.title}
                </li>
              ))}
            </ul>
          )}
          {!activityLoading && !activityError && (
            <div className={styles.pagination}>
              <Pagination page={activityPageNum} totalPages={activityTotalPages} onChange={setActivityPageNum} />
            </div>
          )}
        </div>
      </Card>

      {/* ⑤ 내 신고 내역 (처리중 / 처리완료) */}
      <Card title="신고 내역">
        {reportsError ? (
          <ErrorState message={getErrorMessage(reportsError)} onRetry={reloadReports} />
        ) : !reports ? (
          <LoadingSkeleton count={1} />
        ) : reports.length === 0 ? (
          <EmptyState title="신고한 내역이 없어요" />
        ) : (
          <>
            <ul className={styles.reportList}>
              {reports.map((r) => (
                <li key={r.id} className={styles.reportItem}>
                  <span>{r.targetTitle}</span>
                  <Badge variant={r.status === 'done' ? 'done' : 'processing'}>
                    {r.status === 'done' ? '처리완료' : '처리중'}
                  </Badge>
                </li>
              ))}
            </ul>
            <div className={styles.pagination}>
              <Pagination page={reportPageNum} totalPages={reportTotalPages} onChange={setReportPageNum} />
            </div>
          </>
        )}
      </Card>

      {/* ⑥ 회원 탈퇴 */}
      <Card title="회원 탈퇴">
        <Button variant="dangerFill" onClick={() => setWithdrawOpen(true)}>
          회원 탈퇴하기
        </Button>
      </Card>

      {/* 탈퇴 확인 모달 */}
      <Modal
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title="정말 탈퇴할까요?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setWithdrawOpen(false)}>취소</Button>
            <Button variant="dangerFill" onClick={handleWithdraw} disabled={withdrawing}>
              탈퇴하기
            </Button>
          </>
        }
      >
        <p style={{ marginTop: 0 }}>보유 포인트와 아이템이 모두 사라지고 되돌릴 수 없어요.</p>
      </Modal>
    </PageContainer>
  )
}
