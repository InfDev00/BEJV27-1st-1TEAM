// 프로필 = 장착(isPlaced=1)한 EGG, 성충 아이템 이미지
const PROFILE_IMG_SQL = `
    (SELECT i.imgUrl
     FROM ItemUser iu
     JOIN Item i ON i.id = iu.itemId
     WHERE iu.userId = U.id
       AND i.category IN('EGG', 'ADULT')
       AND iu.isPlaced = 1
     ORDER BY (i.category = 'ADULT') DESC, iu.itemId
     LIMIT 1)`;

module.exports = { PROFILE_IMG_SQL };