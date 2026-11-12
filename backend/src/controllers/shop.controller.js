const shopService = require("../services/shop.service");
const { setMsg, setError, isPositiveInt } = require("../utils/util");

const purchaseItem = async (req, res) => {
    const userId = req.user.id;
    const {itemId} = req.params;
    if (!isPositiveInt(itemId)) {
        throw setError(400, "올바르지 않은 아이템 번호입니다");
    }
    const result = await shopService.purchaseItem(userId, itemId)
    setMsg(res, "아이템 구매 성공", result);
};

const getCategories = async (req, res) => {
    const result = await shopService.getCategories()
    setMsg(res, "상점 카테고리 조회 성공", result);
};

const getShopItems = async (req, res) => {
    const result = await shopService.getShopItems(req.user.id)
    setMsg(res, "상점 아이템 목록 조회 성공", result)
};

module.exports = { purchaseItem, getCategories, getShopItems };