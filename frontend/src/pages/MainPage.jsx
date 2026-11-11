import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageContainer from '../layouts/PageContainer'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import BugAvatar from '../components/common/BugAvatar'
import HousingRoom from '../components/housing/HousingRoom'
import HousingEditModal from '../components/housing/HousingEditModal'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StatusView'
import { useAuth } from '../contexts/useAuth'
import { getMyProfile, getHousingItems } from '../api/myApi'
import { getMvpList } from '../api/mainApi'
import { getErrorMessage } from '../api/client'
import styles from './MainPage.module.css'

export default function MainPage() {
  const { user, isLoggedIn } = useAuth()
  const navigate = useNavigate()

  // ① 유저 정보 카드 — 로그인했을 때만 상세 프로필 조회 (상태 A: 비로그인)
  const [profile, setProfile] = useState(null)
  const [profileError, setProfileError] = useState('')

  const loadProfile = () => {
    setProfileError('')
    getMyProfile(user.id)
      .then(setProfile)
      .catch((err) => setProfileError(getErrorMessage(err)))
  }

  useEffect(() => {
    if (isLoggedIn) loadProfile()
  }, [isLoggedIn])

  // ② 홈짐 — 로그인했을 때만 보유 아이템 조회 (비로그인 · 실패 시 기본 흰 벽) · 꾸미기는 팝업
  const [housingItems, setHousingItems] = useState([])
  const [housingOpen, setHousingOpen] = useState(false)

  const loadHousingItems = () => {
    return getHousingItems().then((page) => setHousingItems(page.items))
  }

  useEffect(() => {
    if (isLoggedIn) loadHousingItems()
  }, [isLoggedIn])

  // ③ MVP 질문 리스트 (상태 B: 0건)
  const [mvpList, setMvpList] = useState(null)
  const [mvpLoading, setMvpLoading] = useState(true)
  const [mvpError, setMvpError] = useState('')

  const loadMvp = () => {
    setMvpLoading(true)
    setMvpError('')
    getMvpList({ size: 5 })
      .then(setMvpList)
      .catch((err) => setMvpError(getErrorMessage(err)))
      .finally(() => setMvpLoading(false))
  }

  useEffect(() => {
    loadMvp()
  }, [])

  return (
    <PageContainer
      eyebrow="HOME"
      title="오늘도 한 단계 성장해봐요"
      actions={
        <Link to="/questions">
          <Button variant="secondary">질문 게시판 가기 →</Button>
        </Link>
      }
    >
      <div className={styles.grid}>
        {/* ① 유저 정보 카드 */}
        <Card title="내 캐릭터">
          {!isLoggedIn ? (
            <EmptyState title="로그인하고 내 벌레를 키워보세요" description="질문과 답변으로 벌레가 성장해요">
              <Link to="/login">
                <Button variant="lime">로그인</Button>
              </Link>
            </EmptyState>
          ) : profileError ? (
            <ErrorState message={profileError} onRetry={loadProfile} />
          ) : !profile ? (
            <LoadingSkeleton count={1} />
          ) : (
            <div className={styles.profile}>
              <BugAvatar
                level={profile.level}
                size={56}
                src={housingItems.find((item) => item.equipped && ['EGG', 'ADULT'].includes(item.category))?.imgUrl}
              />
              <p className={styles.nickname}>{profile.nickname}</p>
              <Badge variant="active">Lv.{profile.level}</Badge>
              <div className={styles.expBar}>
                <div
                  className={styles.expFill}
                  style={{ width: `${Math.min(100, (profile.exp / profile.nextExp) * 100)}%` }}
                />
              </div>
              <p className={styles.expText}>{profile.exp} / {profile.nextExp} EXP</p>
              <p className={styles.point}>{profile.point.toLocaleString()} P</p>
            </div>
          )}
        </Card>

        {/* ② 홈짐(캐릭터 꾸미기) 미리보기 */}
        <Card
          title="나의 홈짐"
          className={styles.housingCard}
          extra={
            isLoggedIn && (
              <Button variant="lime" size="sm" onClick={() => setHousingOpen(true)}>꾸미기</Button>
            )
          }
        >
          {!isLoggedIn ? (
            <EmptyState title="로그인하고 홈짐을 꾸며보세요" description="모은 아이템으로 나만의 홈짐을 만들 수 있어요">
              <Link to="/login">
                <Button variant="lime">로그인</Button>
              </Link>
            </EmptyState>
          ) : (
            <HousingRoom items={housingItems.filter((item) => item.equipped)} size="sm" />
          )}
        </Card>

        {/* 하우징 꾸미기 팝업 (마이페이지와 공용) */}
        <HousingEditModal
          open={housingOpen}
          onClose={() => setHousingOpen(false)}
          items={housingItems}
          onChange={loadHousingItems}
        />
      </div>

      {/* ③ MVP 질문 리스트 */}
      <Card title="MVP 질문" extra="좋아요 많은 순">
        {mvpLoading && <LoadingSkeleton count={3} />}
        {!mvpLoading && mvpError && <ErrorState message={mvpError} onRetry={loadMvp} />}
        {!mvpLoading && !mvpError && mvpList?.length === 0 && (
          <EmptyState title="아직 MVP 질문·답변이 없어요" description="좋아요를 많이 받은 글이 여기에 올라와요">
            <Link to="/questions">
              <Button variant="secondary">질문 둘러보기</Button>
            </Link>
          </EmptyState>
        )}
        {!mvpLoading && !mvpError && mvpList?.length > 0 && (
          <ol className={styles.mvpList}>
            {mvpList.map((item, i) => (
              <li key={item.id} className={styles.mvpItem} onClick={() => navigate(`/questions/${item.questionId}`)}>
                <span className={styles.rank}>{i + 1}</span>
                <Badge variant="mvp">MVP</Badge>
                <span className={styles.mvpTitle}>{item.title}</span>
                <span className={styles.mvpMeta}>{item.nickname}</span>
                <span className={styles.like}><span className={styles.heartIcon}>♥</span> {item.likeCount}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </PageContainer>
  )
}