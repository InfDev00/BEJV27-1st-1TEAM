import { useState } from 'react'
import Modal from '../common/Modal'
import Badge from '../common/Badge'
import Button from '../common/Button'
import Segmented from '../common/Segmented'
import { EmptyState } from '../common/StatusView'
import HousingRoom from './HousingRoom'
import { useToast } from '../../contexts/useToast'
import { toggleHousingItemEquipment } from '../../api/myApi'
import { getErrorMessage } from '../../api/client'
import styles from './HousingEditModal.module.css'

// 하우징 카테고리 탭 (value 는 BE Item.category)
const HOUSING_TABS = [
  { value: 'WALLPAPER', label: '벽지' },
  { value: 'FLOOR', label: '바닥' },
  { value: 'MACHINE', label: '운동기구' },
  { value: 'EGG', label: '캐릭터' },
]

// ── 하우징 꾸미기 팝업 (메인 · 마이페이지 공용) ──
// 위 미리보기 · 아래 카테고리 탭 + 보유 아이템 → 선택 후 장착 / 해제
// open     : 보일지 여부 (부모 state)
// onClose  : 닫기
// items    : 보유 아이템 전체 (getHousingItems 의 items)
// onChange : 장착 / 해제 성공 후 호출 → 부모가 목록을 다시 불러옴
//
// 사용 예 : <HousingEditModal open={open} onClose={() => setOpen(false)} items={items} onChange={loadItems} />
export default function HousingEditModal({ open, onClose, items = [], onChange }) {
  const { showToast } = useToast()
  const [housingTab, setHousingTab] = useState('WALLPAPER')
  const [selectedId, setSelectedId] = useState(null)

  const tabItems = items.filter((item) => item.category === housingTab)
  const selectedItem = tabItems.find((item) => item.id === selectedId)
  // 미리보기 : 장착된 아이템 + 선택한 아이템 (같은 카테고리의 장착 아이템 대신 보여줌)
  const previewItems = items
    .filter((item) => item.equipped && item.category !== selectedItem?.category)
    .concat(selectedItem ?? [])

  // 닫기 → 선택 초기화 (다시 열면 미리보기가 장착 상태부터)
  const handleClose = () => {
    setSelectedId(null)
    onClose()
  }

  // 탭을 바꾸면 선택 초기화
  const handleTab = (tab) => {
    setHousingTab(tab)
    setSelectedId(null)
  }

  // 아이템 토글 : 장착할 땐 같은 카테고리(현재 탭)에서 장착중인 아이템을 먼저 해제 → 카테고리당 하나만
  const handleEquip = async (item) => {
    try {
      const equipped = tabItems.find((i) => i.equipped && i.id !== item.id)
      if (!item.equipped && equipped) await toggleHousingItemEquipment(equipped.id)
      await toggleHousingItemEquipment(item.id)
      onChange?.()
      showToast(item.equipped ? '아이템을 해제했어요' : '아이템을 장착했어요')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="하우징 꾸미기"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={() => setSelectedId(null)}>초기화</Button>
          <Button
            variant={selectedItem?.equipped ? 'danger' : 'lime'}
            onClick={() => handleEquip(selectedItem)}
            disabled={!selectedItem}
          >
            {selectedItem?.equipped ? '해제' : '장착'}
          </Button>
        </>
      }
    >
      <div className={styles.housing}>
        <HousingRoom items={previewItems} size="sm" className={styles.preview} />

        <div className={styles.housingPanel}>
          <Segmented size="sm" options={HOUSING_TABS} value={housingTab} onChange={handleTab} ariaLabel="하우징 분류" />

          {tabItems.length === 0 ? (
            <EmptyState title="아이템이 없어요" showMark={false} />
          ) : (
            <div className={styles.itemGrid}>
              {tabItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.itemCard} ${item.id === selectedId ? styles.itemSelected : ''}`}
                  aria-pressed={item.id === selectedId}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className={styles.itemBadge}>
                    <Badge variant={item.equipped ? 'solved' : 'unsolved'}>
                      {item.equipped ? '장착중' : '보유중'}
                    </Badge>
                  </span>
                  {item.name} {/* 추후 이미지로 변경 */}
                </button>
              ))}
              {/* TODO: 테스트용 빈 칸 30개 (아이템 많을 때 느낌 확인) → 확인 후 삭제 */}
              {Array.from({ length: 30 }, (_, i) => (
                <div key={`test-${i}`} className={styles.itemCard}>빈 칸</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
