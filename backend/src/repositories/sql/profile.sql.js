const { ITEM_CATEGORY } = require("../../constants/itemCategory");

// 프로필 = 장착(isPlaced=1)한 EGG, 성충 아이템 이미지
const PROFILE_IMG_SQL = `
    (SELECT i.imgUrl
     FROM ItemUser iu
     JOIN Item i ON i.id = iu.itemId
     WHERE iu.userId = U.id
       AND i.category IN('${ITEM_CATEGORY.EGG}', '${ITEM_CATEGORY.ADULT}')
       AND iu.isPlaced = 1
     ORDER BY (i.category = '${ITEM_CATEGORY.ADULT}') DESC, iu.itemId
     LIMIT 1)`;

module.exports = { PROFILE_IMG_SQL };