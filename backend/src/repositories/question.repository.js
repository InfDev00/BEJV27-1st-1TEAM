const pool = require("../config/db");

exports.findAll = async () => {
    const sql = `
        SELECT * 
        FROM Question 
    `;
    const [rows] = await pool.query(sql);
    return rows;
}

exports.findById = async (id, conn = pool) => {
    const sql = `
        SELECT * 
        FROM Question 
        WHERE id = ? 
    `;
    const [rows] = await conn.query(sql, [id]);
    return rows[0] ?? null;
}

exports.findAllByUserId = async (page, size, userId) => {
    const sql = `
        SELECT *
        FROM Question
        WHERE userId = ?
        ORDER BY createdAt DESC, id DESC
        LIMIT ? OFFSET ?
    `;
    const [rows] = await pool.query(sql, [userId, size, (page - 1) * size]);

    const sql2 = "SELECT COUNT(*) AS count FROM Question WHERE userId = ?";
    const [[{ count }]] = await pool.query(sql2, [userId]);
    return { rows, count };
}

exports.findAllPublished = async (userId, page, pageSize, sort) => {
    const id = Number(userId);
    const limit = Number(pageSize);
    const offset = (Number(page) - 1) * limit;
    const sortBy = sort === "latest" ? "createdAt DESC" : "createdAt ASC";

    const sql = `
        SELECT *
        FROM Question
        WHERE isDrafted = 0 
            AND isBlocked = 0
            AND userId = ?
        ORDER BY ?
        LIMIT ? OFFSET ?
    `;
    const [rows] = await pool.query(sql, [id, sortBy, limit, offset]);
    return rows;
};

exports.findByTitle = async (title) => {
    const sql = `
        SELECT * 
        FROM Question 
        WHERE title LIKE ?
    `;
    const [rows] = await pool.query(sql, [`%${title}%`]);
    return rows;
}

exports.createQuestion = async (question) => {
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

    const [result] = await pool.query(sql, params);
    return result;
};

// 일반 사용자 수정 - 임시저장(isDrafted) 수정은 보류
const NORMAL_UPDATABLE = ["title", "content", "imgUrl"];

exports.updateQuestionById = async (id, question, conn = pool) => {
    const cols = NORMAL_UPDATABLE.filter(
        (cols) => question[cols] !== undefined
    );

    if (cols.length === 0) {
        return 0;
    }

    const sql = `
        UPDATE Question 
        SET ${cols.map((cols) => `${cols} = ?`).join(", ")}
        WHERE id = ?
    `;

    const params = [
        ...cols.map((cols) => question[cols]),
        id,
    ];

    const [result] = await conn.query(sql, params);
    return result.affectedRows;
}

exports.deleteQuestionById = async (id) => {
    const sql = `
        DELETE FROM Question
        WHERE id = ?
    `;
    const [result] = await pool.query(sql, [id]);
    return result.affectedRows;
}

exports.updateQuestionMVP = async (id, conn = pool) => {
    const sql = `
    UPDATE Question
    SET isMVP = 1
    WHERE id = ? AND isMVP = 0`;
    const [result] = await conn.query(sql, [id]);
    return result.affectedRows;
}