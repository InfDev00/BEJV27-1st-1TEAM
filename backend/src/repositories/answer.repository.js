const pool = require("../config/db");

exports.findAll = async (questionId, conn = pool) => {
    const sql = "SELECT * FROM Answer WHERE questionId = ?";
    const [rows] = await conn.query(sql, [questionId]);
    return rows;
}

exports.findAllByQuestionId = async (page, size, questionId, conn = pool) => {
    const sql = `
        SELECT 
            A.id,
            A.questionId,
            A.content,
            U.id AS userId,
            U.nickname,
            (
                SELECT I.imgUrl
                FROM ItemUser IU
                JOIN Item I ON I.id = IU.itemId
                WHERE IU.userId = U.id
                  AND IU.isPlaced = 1
                  AND I.category = 'EGG'
                  LIMIT 1
            ) AS profileImgUrl,
            U.exp,
            A.isAccepted,
            A.createdAt,
            A.updatedAt
        FROM Answer A
        JOIN User U ON U.id = A.userId
        WHERE A.questionId = ?
        ORDER BY A.isAccepted DESC, A.createdAt
        LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [questionId, size, (page - 1) * size]);
    const [[{ count }]] = await conn.query("SELECT COUNT(*) AS count FROM Answer WHERE questionId = ?", [questionId]);
    return { rows, count };
}

exports.findAllByUserId = async (page, size, userId, conn = pool) => {
    const sql = "SELECT * FROM Answer WHERE userId = ? ORDER BY createdAt DESC, id DESC LIMIT ? OFFSET ?";
    const [rows] = await conn.query(sql, [userId, size, (page - 1) * size]);
    const [[{ count }]] = await conn.query("SELECT COUNT(*) AS count FROM Answer WHERE userId = ?", [userId]);
    return { rows, count };
}

exports.findById = async (id, conn = pool) => {
    const sql = `
        SELECT
            A.*,
            U.nickname,
            (
                SELECT I.imgUrl
                FROM ItemUser IU
                JOIN Item I ON I.id = IU.itemId
                WHERE IU.userId = U.id
                  AND IU.isPlaced = 1
                  AND I.category = 'EGG'
                  LIMIT 1
            ) AS profileImgUrl,
            U.exp
        FROM Answer A
        JOIN User U ON U.id = A.userId
        WHERE A.id = ?
    `;
    const [rows] = await conn.query(sql, [id]);
    return rows[0] ?? null;
}

exports.create = async (answer, conn = pool) => {
    const sql = `INSERT INTO Answer (userId, questionId, content) VALUES (?,?,?)`;
    const params = [answer.userId, answer.questionId, answer.content];
    const [result] = await conn.query(sql, params);
    return exports.findById(result.insertId, conn);
}

const UPDATABLE = ["content", "isAccepted"];

exports.update = async (id, json, conn = pool) => {
    const cols = UPDATABLE.filter(col => json[col] !== undefined);
    if (cols.length > 0) {
        const sql = `UPDATE Answer SET ${cols.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`;
        await conn.query(sql, [...cols.map((col) => json[col]), id]);
    }
    return exports.findById(id, conn);
}

exports.delete = async (id, conn = pool) => {
    const answer = await exports.findById(id, conn);
    if (!answer) return null;
    await conn.query(`DELETE FROM Answer WHERE id = ?`, [id]);
    return answer;
}