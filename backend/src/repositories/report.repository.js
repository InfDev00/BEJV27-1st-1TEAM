const pool = require("../config/db");
const REPORT_TYPE = require("../constants/reportType");

exports.findById = async (id, conn = pool) => {
    const sql = `
        SELECT *
        FROM Report
        WHERE id = ?    
    `;
    const [rows] = await conn.query(sql, [id]);
    return rows[0] ?? null;
}

exports.createReport = async (userId, targetType, targetId, conn = pool) => {
    const sql = `
        INSERT INTO Report (userId, targetType, targetId)
        VALUES (?, ?, ?)
    `
    const [result] = await conn.query(sql, [userId, targetType, targetId]);
    return exports.findById(result.insertId, conn);
}

async function findAll(page, size, userId) {
    const where = userId ? `WHERE r.userId = ?` : "";
    const filter = userId ? [userId] : [];

    const sql1 = `
        SELECT r.id, r.isSolved, r.createdAt,
               u1.id AS reportUserId, u1.nickname AS reportUserName,
               u2.id AS reportedUserId, u2.nickname AS reportedUserName,
               r.targetType,
               r.targetId,
               COALESCE(q.content, a.content) AS targetContent
        FROM Report r
        LEFT JOIN Question q ON r.targetType = ? AND q.id = r.targetId
        LEFT JOIN Answer a ON r.targetType = ? AND a.id = r.targetId
        JOIN User u1 ON u1.id = r.userId
        LEFT JOIN User u2 ON u2.id = COALESCE(q.userId, a.userId)
        ${where}
        ORDER BY r.createdAt DESC, r.id DESC
        LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql1,
        [REPORT_TYPE.QUESTION, REPORT_TYPE.ANSWER, ...filter, size, (page - 1) * size]);

    const [[{ count }]] = await conn.query(`SELECT COUNT(*) AS count FROM Report r ${where}`, filter);
    return { rows, count };
}

exports.findAllWithUsers = async (page, size, conn = pool) => {
    return findAll(page, size, null, conn);
}

exports.findAllWithUsersByUserId = async (page, size, userId, conn = pool) => {
    return findAll(page, size, userId, conn);
}

exports.countUnsolved = async (conn = pool) => {
    const [[{ count }]] = await conn.query("SELECT COUNT(*) AS count FROM Report WHERE isSolved = 0");
    return count;
}

exports.updateSolved = async (id, conn = pool) => {
    const sql = "UPDATE Report SET isSolved = 1 WHERE id = ?";
    await conn.query(sql, [id]);
    return exports.findById(id, conn);
}