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

exports.create = async (user) => {
    const sql = `INSERT INTO User (email, password, nickname, role) VALUES (?,?,?,?)`;
    const params = [user.email, user.password, user.nickname, user.role];
    const [result] = await pool.query(sql, params);
    return result;
}

const UPDATABLE = ["password", "nickname", "role", "state", "exp", "money"];

exports.update = async (id, user) => {
    const cols = UPDATABLE.filter((col) => user[col] !== undefined);
    if (cols.length === 0) return 0;

    const sql = `UPDATE User SET ${cols.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`;
    const params = [...cols.map((col) => user[col]), id];

    const [result] = await pool.query(sql, params);
    return result.affectedRows;
}