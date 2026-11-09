import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageContainer from '../layouts/PageContainer'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Chip from '../components/common/Chip'
import Segmented from '../components/common/Segmented'
import Modal from '../components/common/Modal'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import { checkNickname } from '../api/userApi'
import {
  getMyProfile,
  updateMyProfile,
  getHousingItems,
  equipHousingItem,
  getMyActivity,
  getMyReports,
  deleteAccount,
} from '../api/myApi'
import { getErrorMessage } from '../api/client'
import styles from './MyPage.module.css'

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
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // ① 개인정보 조회 · 수정 (② 레벨 · 경험치도 이 profile 데이터를 사용)
  const [profile, setProfile] = useState(null)
  const [profileError, setProfileError] = useState('')
  const [editing, setEditing] = useState(false)
  const [nickname, setNickname] = useState('')
  const [nicknameMsg, setNicknameMsg] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)

  // 내 프로필 불러오기
  const loadProfile = () => {
    setProfileError('')
    getMyProfile(user.id)
      .then((data) => {
        setProfile(data)
        setNickname(data.nickname)
      })
      .catch((err) => setProfileError(getErrorMessage(err)))
  }

  useEffect(() => {
    loadProfile()
  }, [])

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
      setEditing(false)
      showToast('개인정보를 수정했어요')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  // ③ 홈짐 꾸미기 (보유 아이템 목록 · 장착)
  const [items, setItems] = useState(null)
  const [itemsError, setItemsError] = useState('')

  // 보유 아이템 불러오기
  const loadItems = () => {
    setItemsError('')
    getHousingItems()
      .then((page) => setItems(page.items))
      .catch((err) => setItemsError(getErrorMessage(err)))
  }

  useEffect(() => {
    loadItems()
  }, [])

  // 아이템 장착 → 성공하면 목록 다시 불러오기
  const handleEquip = async (itemId) => {
    try {
      await equipHousingItem(itemId)
      loadItems()
      showToast('아이템을 장착했어요')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    }
  }

  // ④ 활동 내역 (탭을 바꿀 때마다 다시 불러옴)
  const [activityTab, setActivityTab] = useState('questions')
  const [activityList, setActivityList] = useState(null)
  const [activityLoading, setActivityLoading] = useState(true)
  const [activityError, setActivityError] = useState('')

  // 선택한 탭의 활동 내역 불러오기
  const loadActivity = (type) => {
    setActivityLoading(true)
    setActivityError('')
    getMyActivity(user.id, type)
      .then((page) => setActivityList(page.items))
      .catch((err) => setActivityError(getErrorMessage(err)))
      .finally(() => setActivityLoading(false))
  }

  useEffect(() => {
    loadActivity(activityTab)
  }, [activityTab])

  // ⑤ 내 신고 내역
  const [reports, setReports] = useState(null)
  useEffect(() => {
    getMyReports(user.id).then((page) => setReports(page.items))
  }, [])

  // ⑥ 회원 탈퇴 (확인 모달 + 비밀번호 재확인)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [withdrawPassword, setWithdrawPassword] = useState('')
  const [withdrawError, setWithdrawError] = useState('')
  const [withdrawing, setWithdrawing] = useState(false)

  // 탈퇴 처리 → 성공하면 로그아웃 후 메인으로
  const handleWithdraw = async () => {
    setWithdrawing(true)
    setWithdrawError('')
    try {
      await deleteAccount(user.id, withdrawPassword)
      logout()
      showToast('탈퇴 처리가 완료됐어요')
      navigate('/')
    } catch (err) {
      setWithdrawError(getErrorMessage(err))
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
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              수정
            </Button>
          )
        }
      >
        {profileError ? (
          <ErrorState message={profileError} onRetry={loadProfile} />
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

      {/* ③ 홈짐 꾸미기 (칩을 누르면 장착 ↔ 해제) */}
      <Card title="홈짐 꾸미기">
        {itemsError ? (
          <ErrorState message={itemsError} onRetry={loadItems} />
        ) : !items ? (
          <LoadingSkeleton count={2} />
        ) : (
          <div className={styles.itemGrid}>
            {items.map((item) => (
              <Chip key={item.id} selected={item.equipped} onClick={() => handleEquip(item.id)}>
                {item.equipped ? `✓ ${item.name}` : item.name}
              </Chip>
            ))}
          </div>
        )}
      </Card>

      {/* ④ 활동 내역 (로딩 / 에러 / 0건 / 목록) */}
      <Card title="활동 내역">
        <Segmented size="sm" options={ACTIVITY_TABS} value={activityTab} onChange={setActivityTab} ariaLabel="활동 내역 분류" />
        <div className={styles.activityBody}>
          {activityLoading && <LoadingSkeleton count={2} />}
          {!activityLoading && activityError && <ErrorState message={activityError} onRetry={() => loadActivity(activityTab)} />}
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
                <li key={a.id}>{a.title}</li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      {/* ⑤ 내 신고 내역 (처리중 / 처리완료) */}
      <Card title="신고 내역">
        {!reports ? (
          <LoadingSkeleton count={1} />
        ) : reports.length === 0 ? (
          <EmptyState title="신고한 내역이 없어요" />
        ) : (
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
        )}
      </Card>

      {/* ⑥ 회원 탈퇴 */}
      <Card title="회원 탈퇴">
        <Button variant="dangerFill" onClick={() => setWithdrawOpen(true)}>
          회원 탈퇴하기
        </Button>
      </Card>

      {/* 탈퇴 확인 모달 (비밀번호 입력해야 버튼 활성화) */}
      <Modal
        open={withdrawOpen}
        onClose={() => { setWithdrawOpen(false); setWithdrawPassword(''); setWithdrawError('') }}
        title="정말 탈퇴할까요?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setWithdrawOpen(false)}>취소</Button>
            <Button variant="dangerFill" onClick={handleWithdraw} disabled={withdrawing || !withdrawPassword}>
              탈퇴하기
            </Button>
          </>
        }
      >
        <p style={{ marginTop: 0 }}>보유 포인트와 아이템이 모두 사라지고 되돌릴 수 없어요.</p>
        <Input
          label="비밀번호 확인"
          type="password"
          placeholder="비밀번호 입력"
          value={withdrawPassword}
          onChange={(e) => setWithdrawPassword(e.target.value)}
          error={withdrawError}
        />
      </Modal>
    </PageContainer>
  )
}