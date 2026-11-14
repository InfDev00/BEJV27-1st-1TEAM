import { getShopCategories } from '../api/shopApi'

const ITEM_CATEGORY_LABELS = Object.freeze({
    ALL: '전체',
    WALLPAPER: '벽지',
    FLOOR: '바닥',
    MACHINE: '운동기구',
    EGG: '알',
    ADULT: '성충',
    CHARACTER: '캐릭터',
})

export function getItemCategoryLabel(category) {
    return Object.hasOwn(ITEM_CATEGORY_LABELS, category)
        ? ITEM_CATEGORY_LABELS[category]
        : category
}

export async function loadShopCategoryOptions() {
    const categories = await getShopCategories()
    if (!Array.isArray(categories)) {
        throw new Error('상점 카테고리 응답 형식이 올바르지 않습니다.')
    }

    return categories
        .map((entry) => {
            const value = typeof entry === 'string' ? entry : entry?.value
            return { value, label: entry?.label ?? getItemCategoryLabel(value) }
        })
        .filter(({ value }) => typeof value === 'string' && value && value !== 'ADULT' && value !== 'ALL')
}
