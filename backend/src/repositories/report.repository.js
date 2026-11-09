const pool = require("../config/db");
const REPORT_TYPE = require("../constants/reportType");

exports.findById = async (id) => {
    const sql = `
        SELECT *
        FROM Report
        WHERE id = ?    
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0] ?? null;
}

exports.createReport = async (userId, targetType, targetId) => {
    const sql = `
        INSERT INTO Report (userId, targetType, targetId)
        VALUES (?, ?, ?)
    `
    const [rows] = await pool.query(sql, [userId, targetType, targetId]);
    // return rows.affectedRows;
    return rows;
}

exports.findAllWithUsers = async (page, size) => {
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
        ORDER BY r.createdAt DESC, r.id DESC
        LIMIT ? OFFSET ?
    `;
    const [rows] = await pool.query(sql1, [REPORT_TYPE.QUESTION, REPORT_TYPE.ANSWER, size, (page - 1) * size]);

    const sql2 = `
        SELECT COUNT(*) AS totalCount, SUM(isSolved = 0) AS unsolvedCount
        FROM Report
    `;
    const [[{ totalCount, unsolvedCount }]] = await pool.query(sql2);
    return { rows, totalCount, unsolvedCount: Number(unsolvedCount) };
}

exports.updateSolved = async (id) => {
    const sql = "UPDATE Report SET isSolved = 1 WHERE id = ?";
    const [result] = await pool.query(sql, [id]);
    return result.affectedRows;
}