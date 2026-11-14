const { ITEM_CATEGORY, ITEM_CATEGORY_LABEL } = require("../constants/itemCategory");
const pool = require("../config/db");
const shopRepo = require("../repositories/shop.repository");
const userRepo = require("../repositories/user.repository");
const Item = require("../model/item.model");
const { setError } = require("../utils/util");

exports.purchaseItem = async (userId, itemId) => {
    return pool.withTransaction(async (conn) => {
        const user = await userRepo.findById(userId, conn);
        const item = await shopRepo.findItemById(itemId, conn);

        if (!item) {
            throw setError(404, "해당 아이템은 없는 아이템입니다")
        }
        if (item.category === ITEM_CATEGORY.ADULT) {
            throw setError(409, "해당 아이템은 구매할 수 없습니다")
        }
        const owned = await shopRepo.findItemUser(userId, itemId, conn);
        if (owned) {
            throw setError(409, "이미 보유 중인 아이템입니다");
        }
        if (user.money < item.cost) {
            throw setError(409, "포인트가 부족합니다")
        }
        const updatedUser = await userRepo.addValue(userId, { money: -item.cost }, conn);

        await shopRepo.insertItemUser(userId, itemId, item.category === ITEM_CATEGORY.EGG ? 0 : null, conn)
        await shopRepo.insertPurchaseHistory(userId, itemId, conn)

        return { item: new Item(item), remainingPoint: updatedUser.money };
    });
};

const EGG_MAX_EXP = 100;

// 답변 채택 시 호출: 장착된 알 경험치 증가 → 100 이상이면 성충으로 진화
exports.growEgg = async (userId, amount, conn) => {
    const egg = await shopRepo.findPlacedEgg(userId, conn);
    if (!egg) return; 

    const newExp = egg.eggExp + amount;
    if (newExp < EGG_MAX_EXP || !egg.evolveItemId) { 
        await shopRepo.addEggExp(userId, egg.itemId, amount, conn); 
        return;
    }

    await shopRepo.evolveEgg(userId, egg.itemId, egg.evolveItemId, conn);
};

exports.getCategories = async () => {
    const results = await shopRepo.findCategories();
    const result = results.map(({ category }) => ({ value: category, label: ITEM_CATEGORY_LABEL[category] }))
    return result;
};

exports.getShopItems = async (userId) => {
    const items = await shopRepo.findShopItems(userId);
    const result = items.map(row => ({
                                        id: row.id,
                                        name: row.name,
                                        content: row.content,
                                        category: row.category,
                                        categoryLabel: ITEM_CATEGORY_LABEL[row.category],
                                        cost: row.cost,
                                        imgUrl: row.imgUrl,
                                        isOwned: row.isOwned === 1,
                                    }))
    return result;
};