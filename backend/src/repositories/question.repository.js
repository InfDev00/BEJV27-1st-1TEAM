const pool = require("../config/db");

exports.findById = async (id, conn = pool) => {
    const sql = `
        SELECT * 
        FROM Question 
        WHERE id = ? 
    `;
    const [rows] = await conn.query(sql, [id]);
    return rows[0] ?? null;
}

exports.findAllByUserId = async (page, size, userId, conn = pool) => {
    const sql = `
        SELECT *
        FROM Question
        WHERE userId = ?
        ORDER BY createdAt DESC, id DESC
        LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [userId, size, (page - 1) * size]);

    const sql2 = "SELECT COUNT(*) AS count FROM Question WHERE userId = ?";
    const [[{ count }]] = await conn.query(sql2, [userId]);
    return { rows, count };
}

exports.findAll = async (page, size, userId, sortOption, conn = pool) => {
    const condition = ["isDrafted = 0", "isBlocked = 0"];
    const params = []; // SQL 쿼리에서 사용할 파라미터 배열

    if (userId > 0) {
        condition.push("userId = ?");
        params.push(userId);
    }

    const where = condition.join(" AND ");

    const sql = `
        SELECT *
        FROM Question
        WHERE ${where}
        ORDER BY ${sortOption}
        LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [...params, size, (page - 1) * size]);

    const sql2 = `SELECT COUNT(*) AS count FROM Question WHERE ${where}`;
    const [[{ count }]] = await conn.query(sql2, params);
    return { rows, count };
};

exports.findByTitle = async (page, size, title, conn = pool) => {
    // 공개 질문만 검색 (차단·임시저장 제외)
    const where = "title LIKE ? AND isBlocked = 0 AND isDrafted = 0";
    const sql = `
        SELECT *
        FROM Question
        WHERE ${where}
        ORDER BY createdAt DESC, id DESC
        LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [`%${title}%`, size, (page - 1) * size]);
    const [[{ count }]] = await conn.query(`SELECT COUNT(*) AS count FROM Question WHERE ${where}`, [`%${title}%`]);
    return { rows, count };
}

exports.create = async (question, conn = pool) => {
    const sql = `
        INSERT INTO Question (
            userId,
            title,
            content,
            isDrafted,
            imgUrl
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    const params = [
        question.userId,
        question.title,
        question.content,
        question.isDrafted ?? 0,
        question.imgUrl ?? null,
    ];

    const [result] = await conn.query(sql, params);
    return exports.findById(result.insertId, conn);
};

// 일반 사용자 수정 - 임시저장(isDrafted) 수정은 보류
const NORMAL_UPDATABLE = ["title", "content", "imgUrl"];

exports.updateById = async (id, question, conn = pool) => {
    const cols = NORMAL_UPDATABLE.filter(
        (cols) => question[cols] !== undefined
    );

    if (cols.length > 0) {
        const sql = `
            UPDATE Question 
            SET ${cols.map((cols) => `${cols} = ?`).join(", ")}
            WHERE id = ?
        `;

        const params = [
            ...cols.map((cols) => question[cols]),
            id,
        ];

        await conn.query(sql, params);
    }
    return exports.findById(id, conn);
}

exports.deleteById = async (id, conn = pool) => {
    const question = await exports.findById(id, conn);
    if (!question) return null;

    const sql = `
        DELETE FROM Question
        WHERE id = ?
    `;
    await conn.query(sql, [id]);
    return question;
}

// 이미 MVP 였다면 null 반환 (보상 중복 지급 방지 신호)
exports.updateMVP = async (id, conn = pool) => {
    const sql = `
    UPDATE Question
    SET isMVP = 1
    WHERE id = ? AND isMVP = 0`;
    const [result] = await conn.query(sql, [id]);
    if (result.affectedRows === 0) return null;
    return exports.findById(id, conn);
}