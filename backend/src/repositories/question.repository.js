const pool = require("../config/db");

exports.findAll = async () => {
    const sql = `
        SELECT * 
        FROM Question 
    `;
    const [rows] = await pool.query(sql);
    return rows;
}

exports.findAllPublished = async () => {
    const sql = `
        SELECT *
        FROM Question
        WHERE isDrafted = 0 
            AND isBlocked = 0
    `;
    const [rows] = await pool.query(sql);
    return rows;
};

exports.findById = async (id) => {
    const sql = `
        SELECT * 
        FROM Question 
        WHERE id = ?
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0] ?? null;
}

exports.findByUserId = async (userId) => {
    const sql = `
        SELECT * 
        FROM Question 
        WHERE userId = ?
    `;
    const [rows] = await pool.query(sql, [userId]);
    return rows;
}

exports.findByTitle = async (title) => {
    const sql = `
        SELECT * 
        FROM Question 
        WHERE title = ?
    `;
    const [rows] = await pool.query(sql, [title]);
    return rows;
}

exports.create = async (question) => {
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
// 일반 수정 가능한 필드
const NORMAL_UPDATABLE = ["title", "content", "imgUrl"];

exports.updateNormal = async (id, question) => {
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

// 관리자 수정 - 모든 필드 수정 가능

const ADMIN_UPDATABLE = ["title", "content", "viewCount", "isMVP", "isBlocked", "isDrafted", "imgUrl"];

exports.updateAdmin = async (id, question) => {
    const cols = ADMIN_UPDATABLE.filter(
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

exports.deleteById = async (id) => {
    const sql = `
        DELETE FROM Question
        WHERE id = ?
    `;
    const [result] = await pool.query(sql, [id]);
    return result.affectedRows;
}

