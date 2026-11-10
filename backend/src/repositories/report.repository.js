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

// userId: 신고자 필터, solved: 1(해결) / 0(미해결) / null(전체)
async function findAll(page, size, { userId = null, solved = null }, conn) {

    const conditions = [], params = [];
    if (userId !== null) {
        conditions.push("r.userId = ?");
        params.push(userId);
    }

    if (solved !== null) {
        conditions.push("r.isSolved = ?");
        params.push(solved);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql1 = `
        SELECT r.id, r.isSolved, r.createdAt,
               u1.id AS reportUserId, u1.nickname AS reportUserName,
               u2.id AS reportedUserId, u2.nickname AS reportedUserName,
               r.targetType,
               r.targetId,
               CASE
                   WHEN r.targetType = 'QUESTION' THEN q.id
                   WHEN r.targetType = 'ANSWER' THEN a.questionId
               END AS questionId,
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
    const sql2 = `SELECT COUNT(*) AS count FROM Report r ${where}`;
    // 두 쿼리는 서로 독립이라 동시에 실행
    const [[rows], [[{ count }]]] = await Promise.all([
        conn.query(sql1, [REPORT_TYPE.QUESTION, REPORT_TYPE.ANSWER, ...params, size, (page - 1) * size]),
        conn.query(sql2, params),
    ]);

    return { rows, count };
}

exports.findAllWithUsers = async (page, size, conn = pool) => {
    return findAll(page, size, {}, conn);
}

exports.findAllWithUsersBySolved = async (page, size, solved, conn = pool) => {
    return findAll(page, size, { solved }, conn);
}

exports.findAllWithUsersByUserId = async (page, size, userId, conn = pool) => {
    return findAll(page, size, { userId }, conn);
}

exports.updateSolved = async (id, conn = pool) => {
    const sql = "UPDATE Report SET isSolved = 1 WHERE id = ?";
    await conn.query(sql, [id]);
    return exports.findById(id, conn);
}