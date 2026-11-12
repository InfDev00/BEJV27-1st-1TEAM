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