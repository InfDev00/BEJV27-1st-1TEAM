const pool = require("../config/db");

exports.create = async (questionId, conn = pool) => {
    const sql = `INSERT INTO MVPHistory (questionId) VALUES (?)`;
    const [result] = await conn.query(sql, [questionId]);
    return result.affectedRows;
}