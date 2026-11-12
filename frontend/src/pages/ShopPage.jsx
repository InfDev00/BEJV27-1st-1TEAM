import { useEffect, useMemo, useState } from 'react'
import PageContainer from '../layouts/PageContainer'
import Button from '../components/common/Button'
import Modal from '../components/common/Modal'
import { EmptyState } from '../components/common/StatusView'
import { useAuth } from '../contexts/useAuth'
import { useToast } from '../contexts/useToast'
import { getErrorMessage } from '../api/client'
import { getShopCategories, getShopItems, purchaseItem } from '../api/shopApi'
import styles from './ShopPage.module.css'

export default function ShopPage() {
    const { user, isLoggedIn, updateUser } = useAuth()
    const { showToast } = useToast()
    const [items, setItems] = useState([])
    const [categories, setCategories] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [category, setCategory] = useState('ALL')
    const [keyword, setKeyword] = useState('')
    const [selectedItem, setSelectedItem] = useState(null)
    const [isPurchasing, setIsPurchasing] = useState(false)

    useEffect(() => {
        let active = true

        async function loadItems() {
            try {
                const [list, categoryList] = await Promise.all([getShopItems(), getShopCategories()])
                if (!Array.isArray(list) || !Array.isArray(categoryList)) {
                    throw new Error('상점 응답 형식이 올바르지 않습니다.')
                }
                if (active) {
                    setItems(list.filter((item) => item.category !== 'ADULT'))
                    setCategories(categoryList.map((entry) => (
                        typeof entry === 'string' ? { value: entry, label: entry } : entry
                    )).filter((entry) => entry?.value && entry.value !== 'ADULT' && entry.value !== 'ALL'))
                }
            } catch (error) {
                if (active) setLoadError(getErrorMessage(error, '상품 목록을 불러오지 못했어요.'))
            } finally {
                if (active) setIsLoading(false)
            }
        }

        loadItems()
        return () => { active = false }
    }, [])

    const categoryOptions = [{ value: 'ALL', label: '전체' }, ...categories]
    const categoryLabel = (value) => categoryOptions.find((entry) => entry.value === value)?.label ?? value

    const handleSelectItem = (item) => {
        if (isPurchasing) return
        setSelectedItem(item)
    }

    const filteredItems = useMemo(() => {
        const normalizedKeyword = keyword.trim().toLowerCase()
        return items.filter((item) => {
            const matchesCategory = category === 'ALL' || item.category === category
            const matchesKeyword =
                !normalizedKeyword ||
                item.name.toLowerCase().includes(normalizedKeyword) ||
                (item.content ?? '').toLowerCase().includes(normalizedKeyword)
            return matchesCategory && matchesKeyword
        })

    }, [items, category, keyword])


    const handlePurchase = async () => {
        if (!selectedItem || selectedItem.isOwned || isPurchasing) return
        if (!isLoggedIn) {
            showToast('아이템을 구매하려면 로그인이 필요합니다.', 'error')
            return
        }

        setIsPurchasing(true)
        try {
            const purchase = await purchaseItem(selectedItem.id)
            setItems((previousItems) => previousItems.map((item) =>
                item.id === selectedItem.id ? { ...item, isOwned: true } : item
            ))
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

            <section className={styles.tools} aria-label="상품 검색 및 필터">
                <div className={styles.categories} role="tablist" aria-label="상품 카테고리">
                    {categoryOptions.map((item) => (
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
                </div>
            </section>

            <div className={styles.resultHead}>
                <h2>{categoryLabel(category)}</h2>
                {!isLoading && !loadError && <span>{filteredItems.length}개의 상품</span>}
            </div>

            {isLoading ? (
                <p role="status">상품 목록을 불러오는 중이에요.</p>
            ) : loadError ? (
                <p role="alert">{loadError}</p>
            ) : filteredItems.length === 0 ? (
                <EmptyState title="조건에 맞는 상품이 없어요" description="검색어나 카테고리를 바꿔보세요." />
            ) : (
                <section className={styles.grid} aria-label="상품 목록">
                    {filteredItems.map((item) => (
                        <article key={item.id} className={styles.card}>
                            <button type="button" className={styles.imageButton} onClick={() => handleSelectItem(item)}>
                                <img src={item.imgUrl} alt="" />
                                <span>상품 보기</span>
                            </button>
                            <div className={styles.cardBody}>
                                <span className={styles.categoryTag}>{categoryLabel(item.category)}</span>
                                <h3>{item.name}</h3>
                                <p>{item.content}</p>
                                <div className={styles.cardFoot}>
                                    <strong>{item.cost.toLocaleString()} P</strong>
                                    <Button size="sm" disabled={item.isOwned} onClick={() => handleSelectItem(item)}>
                                        {item.isOwned ? '보유 중' : '구매하기'}
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))}
                </section>
            )}

            <Modal open={Boolean(selectedItem)} onClose={() => setSelectedItem(null)} title={selectedItem?.isOwned ? '상품 상세' : '상품 구매'}>
                {selectedItem && (
                    <div className={styles.preview}>
                        <img src={selectedItem.imgUrl} alt={selectedItem.name} />
                        <span className={styles.categoryTag}>{categoryLabel(selectedItem.category)}</span>
                        <h3>{selectedItem.name}</h3>
                        <p>{selectedItem.content}</p>
                        {selectedItem.isOwned ? (
                            <p className={styles.purchaseNotice}>이미 보유한 아이템은 다시 구매할 수 없어요.</p>
                        ) : (
                            <>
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
                            </>
                        )}
                        <div className={styles.previewFoot}>
                            <Button variant="secondary" onClick={() => setSelectedItem(null)}>{selectedItem.isOwned ? '닫기' : '취소'}</Button>
                            <Button onClick={handlePurchase} disabled={selectedItem.isOwned || isPurchasing}>
                                {selectedItem.isOwned ? '보유 중' : isPurchasing ? '구매 처리 중...' : `${selectedItem.cost.toLocaleString()} P로 구매`}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </PageContainer>
    )
}
