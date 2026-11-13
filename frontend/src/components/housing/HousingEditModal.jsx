import { getItemCategoryLabel } from '../../constants/itemCategories'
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
import { EGG_MAX_EXP } from '../../constants'

// 하우징 카테고리 탭 (value 는 BE Item.category)
const HOUSING_TABS = [
  { value: 'WALLPAPER', label: getItemCategoryLabel('WALLPAPER') },
  { value: 'FLOOR', label: getItemCategoryLabel('FLOOR') },
  { value: 'MACHINE', label: getItemCategoryLabel('MACHINE') },
  { value: 'CHARACTER', label: getItemCategoryLabel('CHARACTER') },
]

const getHousingGroup = (category) =>
  ['EGG', 'ADULT'].includes(category) ? 'CHARACTER' : category

// 경험치를 다 채운 알은 성충으로 진화한 것 → 목록 · 미리보기에서 뺌 (성충 ADULT 는 eggExp 100 이어도 그대로 보임)
const isGrownEgg = (item) => item.category === 'EGG' && (item.eggExp ?? 0) >= EGG_MAX_EXP

// ── 하우징 꾸미기 팝업 (메인 · 마이페이지 공용) ──
// 위 미리보기 · 아래 카테고리 탭 + 보유 아이템 → 선택 후 장착 / 해제
// open     : 보일지 여부 (부모 state)
// onClose  : 닫기
// items    : 보유 아이템 전체 (getHousingItems 의 items)
// onChange : 장착 / 해제 성공 후 호출 → 부모가 목록을 다시 불러옴
//
// 사용 예 : <HousingEditModal open={open} onClose={() => setOpen(false)} items={items} onChange={loadItems} />
export default function HousingEditModal({ open, onClose, items: allItems = [], onChange }) {
  const items = allItems.filter((item) => !isGrownEgg(item))
  const { showToast } = useToast()
  const [housingTab, setHousingTab] = useState('WALLPAPER')
  const [selectedId, setSelectedId] = useState(null)
  const [pending, setPending] = useState(false)

  const tabItems = items.filter(
    (item) => getHousingGroup(item.category) === housingTab,
  )
  const selectedItem = tabItems.find((item) => item.id === selectedId)
  // 미리보기 : 장착된 아이템 + 선택한 아이템 (같은 카테고리의 장착 아이템 대신 보여줌)
  const previewItems = items
    .filter(
      (item) =>
        item.equipped &&
        getHousingGroup(item.category) !==
        getHousingGroup(selectedItem?.category),
    )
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

  const handleEquip = async (item) => {
    if (pending) return
    setPending(true)
    try {
      // 같은 category 는 백엔드가 해제해 줌. 알 · 성충은 category 가 달라서 같은 묶음(캐릭터)의 다른 쪽을 먼저 해제
      // (진화해서 목록에서 뺀 알이 장착돼 있을 수도 있어 allItems 에서 찾음)
      const otherEquipped = allItems.find(
        (i) => i.equipped && i.category !== item.category && getHousingGroup(i.category) === getHousingGroup(item.category),
      )
      if (!item.equipped && otherEquipped) await toggleHousingItemEquipment(otherEquipped.id)
      if (item.equipped) setSelectedId(null) // 이전에 장착하고 있던 상태 = 현재 해제되는 상태
      await toggleHousingItemEquipment(item.id)
      showToast(item.equipped ? '아이템을 해제했어요' : '아이템을 장착했어요')
      await onChange?.()
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="하우징 꾸미기"
      size="lg"
      footer={
        <Button
          variant={selectedItem?.equipped ? 'danger' : 'lime'}
          onClick={() => handleEquip(selectedItem)}
          disabled={!selectedItem || pending}
        >
          {selectedItem?.equipped ? '해제' : '장착'}
        </Button>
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
                  <img className={styles.itemImage} src={item.imgUrl} alt="" />
                  <span className={styles.itemName}>{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
