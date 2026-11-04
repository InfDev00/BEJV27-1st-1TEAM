const pool = require("../config/db");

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

exports.create = async (user) => {
    const sql = `INSERT INTO User (email, password, nickname, role) VALUES (?,?,?,?)`;
    const params = [user.email, user.password, user.nickname, user.role];
    const [result] = await pool.query(sql, params);
    return result;
}