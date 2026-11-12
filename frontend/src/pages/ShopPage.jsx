import { useMemo, useState } from 'react'
import PageContainer from '../layouts/PageContainer'
import Button from '../components/common/Button'
import Modal from '../components/common/Modal'
import { EmptyState } from '../components/common/StatusView'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import { SHOP_CATEGORIES, SHOP_CATEGORY_LABEL, SHOP_ITEMS } from '../data/shopItems'
import { getErrorMessage } from '../api/client'
import { purchaseItem } from '../api/shopApi'
import styles from './ShopPage.module.css'

const SORT_OPTIONS = [
    { value: 'recommended', label: '추천순' },
    { value: 'priceLow', label: '가격 낮은순' },
    { value: 'priceHigh', label: '가격 높은순' },
]

export default function ShopPage() {
    const { user, isLoggedIn, updateUser } = useAuth()
    const { showToast } = useToast()
    const [category, setCategory] = useState('ALL')
    const [keyword, setKeyword] = useState('')
    const [sort, setSort] = useState('recommended')
    const [selectedItem, setSelectedItem] = useState(null)
    const [isPurchasing, setIsPurchasing] = useState(false)

    const filteredItems = useMemo(() => {
        const normalizedKeyword = keyword.trim().toLowerCase()
        const items = SHOP_ITEMS.filter((item) => {
            const matchesCategory = category === 'ALL' || item.category === category
            const matchesKeyword =
                !normalizedKeyword ||
                item.name.toLowerCase().includes(normalizedKeyword) ||
                item.content.toLowerCase().includes(normalizedKeyword)
            return matchesCategory && matchesKeyword
        })

        if (sort === 'priceLow') return [...items].sort((a, b) => a.cost - b.cost)
        if (sort === 'priceHigh') return [...items].sort((a, b) => b.cost - a.cost)
        return items
    }, [category, keyword, sort])

    const handlePurchase = async () => {
        if (!selectedItem || isPurchasing) return
        if (!isLoggedIn) {
            showToast('아이템을 구매하려면 로그인이 필요합니다.', 'error')
            return
        }

        setIsPurchasing(true)
        try {
            const purchase = await purchaseItem(selectedItem.id)
            updateUser({ money: purchase.remainingPoint })
            setSelectedItem(null)
            showToast(`${purchase.item.name} 구매를 완료했어요.`)
        } catch (error) {
            showToast(getErrorMessage(error, '아이템 구매에 실패했습니다.'), 'error')
        } finally {
            setIsPurchasing(false)
        }
    }
    return (
        <PageContainer
            eyebrow="BUGYM SHOP"
            title="내 홈짐을 완성해 보세요"
            actions={
                <div className={styles.balance} aria-label="보유 포인트">
                    <span>보유 포인트</span>
                    <strong>{Number(user?.money ?? 0).toLocaleString()} P</strong>
                </div>
            }
        >
            <section className={styles.hero}>
                <div>
                    <span className={styles.heroLabel}>오늘의 홈짐 업그레이드</span>
                    <h2>활동으로 모은 포인트로<br />나만의 공간을 꾸며요.</h2>
                    <p>벌레알부터 운동기구까지, buGym 활동의 결과를 홈짐에 남겨보세요.</p>
                </div>
                <div className={styles.heroBug} aria-hidden="true">🐛</div>
            </section>

            <section className={styles.tools} aria-label="상품 검색 및 정렬">
                <div className={styles.categories} role="tablist" aria-label="상품 카테고리">
                    {SHOP_CATEGORIES.map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            role="tab"
                            aria-selected={category === item.value}
                            className={category === item.value ? styles.categoryActive : styles.category}
                            onClick={() => setCategory(item.value)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className={styles.filters}>
                    <label className={styles.search}>
                        <span className="sr-only">상품 검색</span>
                        <span aria-hidden="true">⌕</span>
                        <input
                            value={keyword}
                            onChange={(event) => setKeyword(event.target.value)}
                            placeholder="상품 이름을 검색해 보세요"
                        />
                    </label>
                    <label>
                        <span className="sr-only">상품 정렬</span>
                        <select value={sort} onChange={(event) => setSort(event.target.value)}>
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </label>
                </div>
            </section>

            <div className={styles.resultHead}>
                <h2>{SHOP_CATEGORY_LABEL[category]}</h2>
                <span>{filteredItems.length}개의 상품</span>
            </div>

            {filteredItems.length === 0 ? (
                <EmptyState title="조건에 맞는 상품이 없어요" description="검색어나 카테고리를 바꿔보세요." />
            ) : (
                <section className={styles.grid} aria-label="상품 목록">
                    {filteredItems.map((item) => (
                        <article key={item.id} className={styles.card}>
                            <button type="button" className={styles.imageButton} onClick={() => setSelectedItem(item)}>
                                <img src={item.imgUrl} alt="" />
                                <span>상품 보기</span>
                            </button>
                            <div className={styles.cardBody}>
                                <span className={styles.categoryTag}>{SHOP_CATEGORY_LABEL[item.category]}</span>
                                <h3>{item.name}</h3>
                                <p>{item.content}</p>
                                <div className={styles.cardFoot}>
                                    <strong>{item.cost.toLocaleString()} P</strong>
                                    <Button size="sm" onClick={() => setSelectedItem(item)}>
                                        구매하기
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))}
                </section>
            )}

            <p className={styles.devNotice}>
                현재 상품 목록은 DB 테스트 데이터와 동일한 개발용 목록입니다. 구매 API가 연결되면 상품을 포인트로 바로 구매할 수 있습니다.
            </p>

            <Modal open={Boolean(selectedItem)} onClose={() => setSelectedItem(null)} title="상품 구매">
                {selectedItem && (
                    <div className={styles.preview}>
                        <img src={selectedItem.imgUrl} alt={selectedItem.name} />
                        <span className={styles.categoryTag}>{SHOP_CATEGORY_LABEL[selectedItem.category]}</span>
                        <h3>{selectedItem.name}</h3>
                        <p>{selectedItem.content}</p>
                        <div className={styles.paymentSummary}>
                            <div>
                                <span>보유 포인트</span>
                                <strong>{Number(user?.money ?? 0).toLocaleString()} P</strong>
                            </div>
                            <div>
                                <span>결제 포인트</span>
                                <strong>- {selectedItem.cost.toLocaleString()} P</strong>
                            </div>
                            <div className={styles.remainingPoint}>
                                <span>구매 후 포인트</span>
                                <strong>{Math.max(0, Number(user?.money ?? 0) - selectedItem.cost).toLocaleString()} P</strong>
                            </div>
                        </div>
                        <p className={styles.purchaseNotice}>구매하면 포인트가 즉시 차감되고 아이템이 내 홈짐에 추가됩니다.</p>
                        <div className={styles.previewFoot}>
                            <Button variant="secondary" onClick={() => setSelectedItem(null)}>취소</Button>
                            <Button onClick={handlePurchase} disabled={isPurchasing}>
                                {isPurchasing ? '구매 처리 중...' : `${selectedItem.cost.toLocaleString()} P로 구매`}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </PageContainer>
    )
}
