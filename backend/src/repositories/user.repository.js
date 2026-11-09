const pool = require("../config/db");

// 관리자에서만 호출되므로 state에 따른 처리 미포함
exports.findAll = async () => {
    const sql = "SELECT * FROM User ORDER BY id";
    const [rows] = await pool.query(sql);
    return rows;
}

exports.findByEmail = async (email) => {
    const sql = "SELECT * FROM User WHERE email = ?";
    const [rows] = await pool.query(sql, [email]);
    return rows[0] ?? null;
}

exports.findByNickname = async (nickname) => {
    const sql = "SELECT * FROM User WHERE nickname = ?";
    const [rows] = await pool.query(sql, [nickname]);
    return rows[0] ?? null;
}

exports.findById = async (id) => {
    const sql = "SELECT * FROM User WHERE id = ?";
    const [rows] = await pool.query(sql, [id]);
    return rows[0] ?? null;
}

exports.create = async (json) => {
    const sql = `INSERT INTO User (email, password, nickname, role) VALUES (?,?,?,?)`;
    const params = [json.email, json.password, json.nickname, json.role];
    const [result] = await pool.query(sql, params);
    return result;
}

const UPDATABLE = ["password", "nickname", "role", "state", "exp", "money"];

exports.update = async (id, json) => {
    const cols = UPDATABLE.filter((col) => json[col] !== undefined);
    if (cols.length === 0) return 0;

    const sql = `UPDATE User SET ${cols.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`;
    const params = [...cols.map((col) => json[col]), id];

    const [result] = await pool.query(sql, params);
    return result.affectedRows;
}

const ADDABLE = ["exp", "money"];

exports.addValue = async (id, json, conn = pool) => {
    const cols = ADDABLE.filter(col => json[col] !== undefined);
    if (cols.length === 0) return 0;

    const sql = `UPDATE User SET ${cols.map(col => `${col} = ${col} + ?`).join(", ")} WHERE id = ?`;
    const [result] = await conn.query(sql, [...cols.map(col => json[col]), id]);
    return result.affectedRows;
}

exports.findMyQuestions = async (userId) => {
    const sql = `
        SELECT *
        FROM Question
        WHERE userId = ?
            AND isBlocked = 0
            AND isDrafted = 0
        ORDER BY createdAt desc
    `;
    const [result] = await pool.query(sql, [userId]);
    return result;
}

exports.findMyAnswers = async (userId) => {
    const sql = `
        SELECT * 
        FROM Answer
        WHERE userId = ?
        ORDER BY createdAt desc
    `;
    const [result] = await pool.query(sql, [userId]);
    return result;
}

exports.findMyHeartQuestions = async (userId) => {
    const sql = `
        SELECT q.*
        FROM QuestionLike ql
        JOIN Question q ON ql.questionId = q.id
        WHERE ql.userId = ?
            AND q.isBlocked = 0
            AND q.isDrafted = 0
        ORDER BY ql.createdAt desc
    `;
    const [result] = await pool.query(sql, [userId]);
    return result;
}

exports.findMyIsAcceptedAnswers = async (userId) => {
    const sql = `
        SELECT *
        FROM Answer
        WHERE userId = ?
            and isAccepted = 1
        ORDER BY updatedAt desc
    `;
    const [result] = await pool.query(sql, [userId]);
    return result;
}

exports.updateMyInfo = async (userId, email, nickname, hashedPassword) => {
    const sql = `
        UPDATE User
        SET email = ?,
            nickname = ?,
            password = ?
        WHERE id = ?
    `;
    const [result] = await pool.query(sql, [email, nickname, hashedPassword, userId]);
    return result.affectedRows;
}

exports.findMyItems = async (userId) => {
    const sql = `
        SELECT i.*
        FROM ItemUser iu
        JOIN Item i on i.id = iu.itemId
        WHERE iu.userId = ?
    `;
    const [result] = await pool.query(sql, [userId]);
    return result;
}

exports.findMyPlacedItems = async (userId) => {
    const sql = `
        SELECT i.*
        FROM ItemUser iu
        JOIN Item i on i.id = iu.itemId
        WHERE iu.userId = ?
            and iu.isPlaced = 1
    `;
    const [result] = await pool.query(sql, [userId]);
    return result;
}

exports.updatePlacedItem = async (userId, itemId) => {
    const sql = `
        UPDATE ItemUser 
        SET isPlaced = 1
        WHERE userId = ? 
            AND itemId = ?
    `;
    const [result] = await pool.query(sql, [userId, itemId]);
    return result.affectedRows;
}