const { ITEM_CATEGORY } = require("../constants/itemCategory");
const pool = require("../config/db");

exports.findItemById = async (id, conn = pool) => {
    const sql = `
        SELECT *
        FROM Item
        WHERE id = ?    
    `;
    const [rows] = await conn.query(sql, [id]);
    return rows[0] ?? null;
}
exports.findItemUser = async (userId, itemId, conn = pool) => {
    const sql = `
        SELECT *
        FROM ItemUser
        WHERE userId = ? AND itemId = ?    
    `;
    const [rows] = await conn.query(sql, [userId, itemId]);
    return rows[0] ?? null;
}
exports.findCategories = async (conn = pool) => {
    const sql = `
        SELECT DISTINCT category 
        FROM Item 
        WHERE category <> ?
        ORDER BY category
    `;
    const [rows] = await conn.query(sql, [ITEM_CATEGORY.ADULT]);
    return rows;
}
exports.findShopItems = async (userId, conn = pool ) => {
    const sql = `
    SELECT i.*,
       EXISTS (SELECT 1 FROM ItemUser iu WHERE iu.itemId = i.id AND iu.userId = ?) AS isOwned
    FROM Item i
    WHERE i.category <> ?
    ORDER BY i.category, i.id
    `;
    const [rows] = await conn.query(sql, [userId, ITEM_CATEGORY.ADULT]);
    return rows;
    
}
exports.insertItemUser = async (userId, itemId, eggExp, conn = pool) => {
    const sql = `
        INSERT INTO ItemUser(userId, itemId, eggExp) VALUES (?, ?, ?)  
    `;
    const params = [userId, itemId, eggExp];
    const [result] = await conn.query(sql, params);
    return result;
}
exports.insertPurchaseHistory = async (userId, itemId, conn = pool) => {
    const sql = `
        INSERT INTO PurchaseHistory(userId, itemId) VALUES (?, ?)  
    `;
    const params = [userId, itemId];
    const [result] = await conn.query(sql, params);
    return result;
}
exports.findPlacedEgg = async (userId, conn = pool) => {
    const sql = `
        SELECT iu.itemId, iu.eggExp, i.evolveItemId
        FROM ItemUser iu
        JOIN Item i ON i.id = iu.itemId
        WHERE iu.userId = ?
        AND i.category = ?
        AND iu.isPlaced = 1
        ORDER BY iu.itemId
        LIMIT 1  
    `;
    const [rows] = await conn.query(sql, [userId, ITEM_CATEGORY.EGG]);
    return rows[0] ?? null;
}

exports.addEggExp = async (userId, itemId, amount, conn = pool) => {
    const sql = `
        UPDATE ItemUser SET eggExp = eggExp + ? WHERE userId = ? AND itemId = ?
    `;
    const params = [amount, userId, itemId,];
    const [result] = await conn.query(sql, params);
    return result;
}

exports.evolveEgg = async (userId, eggId, adultId, conn = pool) => {
    const sqlUpdate = `
    UPDATE ItemUser
    SET isPlaced = 0, isVisible = 0
    WHERE userId = ? AND itemId = ?;
    `
    const Uparams = [userId, eggId]

    const sqlInsert =
    `INSERT INTO ItemUser (userId, itemId, isPlaced, eggExp, isVisible) VALUES (?, ?, 1, 100, 1)`;

    const Iparams = [userId, adultId]

    await conn.query(sqlUpdate, Uparams);
    await conn.query(sqlInsert, Iparams);
}
