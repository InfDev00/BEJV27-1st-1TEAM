const pool = require("../config/db");

exports.findByQuestionId = async (questionId, conn = pool) => {
    const sql = `SELECT * FROM MVPHistory WHERE questionId = ? LIMIT 1`;
    const [rows] = await conn.query(sql, [questionId]);
    return rows[0] ?? null;
}

exports.create = async (questionId, conn = pool) => {
    const sql = `INSERT INTO MVPHistory (questionId) VALUES (?)`;
    const [result] = await conn.query(sql, [questionId]);
    const [rows] = await conn.query(`SELECT * FROM MVPHistory WHERE id = ?`, [result.insertId]);
    return rows[0] ?? null;
}