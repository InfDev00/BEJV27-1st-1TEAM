const pool = require("../config/db");

exports.findAll = async (questionId) => {
    const sql = "SELECT * FROM Answer WHERE questionId = ?";
    const [rows] = await pool.query(sql, [questionId]);
    return rows;
}

exports.findAllByQuestionId = async (page, size, questionId) => {
    const sql = "SELECT * FROM Answer WHERE questionId = ? ORDER BY isAccepted DESC, createdAt LIMIT ? OFFSET ?";
    const [rows] = await pool.query(sql, [questionId, size, (page - 1) * size]);
    const [[{ count }]] = await pool.query("SELECT COUNT(*) AS count FROM Answer WHERE questionId = ?", [questionId]);
    return { rows, count };
}

exports.findAllByUserId = async (page, size, userId) => {
    const sql = "SELECT * FROM Answer WHERE userId = ? ORDER BY createdAt DESC, id DESC LIMIT ? OFFSET ?";
    const [rows] = await pool.query(sql, [userId, size, (page - 1) * size]);
    const [[{ count }]] = await pool.query("SELECT COUNT(*) AS count FROM Answer WHERE userId = ?", [userId]);
    return { rows, count };
}

exports.findById = async (id) => {
    const sql = "SELECT * FROM Answer WHERE id = ?";
    const [rows] = await pool.query(sql, [id]);
    return rows[0] ?? null;
}

exports.create = async (answer) => {
    const sql = `INSERT INTO Answer (userId, questionId, content) VALUES (?,?,?)`;
    const params = [answer.userId, answer.questionId, answer.content];
    const [result] = await pool.query(sql, params);

    return result;
}

const UPDATABLE = ["content", "isAccepted"];

exports.update = async (id, json, conn = pool) => {
    const cols = UPDATABLE.filter(col => json[col] !== undefined);
    if (cols.length === 0) return 0;

    const sql = `UPDATE Answer SET ${cols.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`;
    const params = [...cols.map((col) => json[col]), id];

    const [result] = await conn.query(sql, params);
    return result.affectedRows;
}

exports.delete = async (id) => {
    const sql = `DELETE FROM Answer WHERE id = ?`;
    const [result] = await pool.query(sql, [id]);
    return result.affectedRows;
}