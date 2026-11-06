const pool = require("../config/db");

exports.findAll = async () => {
    const sql = `
        SELECT * 
        FROM Question 
    `;
    const [rows] = await pool.query(sql);
    return rows;
}

exports.findById = async (id) => {
    const sql = `
        SELECT * 
        FROM Question 
        WHERE id = ? 
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0] ?? null;
}

exports.findAllPublished = async (userId, limit, offset, sortOption) => {
    const condition = ["isDrafted = 0", "isBlocked = 0"];
    const params = []; // SQL 쿼리에서 사용할 파라미터 배열

    if (userId > 0) {
        condition.push("userId = ?");
        params.push(userId);
    }

    params.push(limit, offset);

    const sql = `
        SELECT *
        FROM Question
        WHERE ${condition.join(" AND ")}
        ORDER BY ${sortOption}
        LIMIT ? OFFSET ?
    `;
    const [rows] = await pool.query(sql, params);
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

exports.updateQuestionById = async (id, question) => {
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

    const [result] = await pool.query(sql, params);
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