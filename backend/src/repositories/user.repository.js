const { PROFILE_IMG_SQL } = require("./sql/profile.sql");

const pool = require("../config/db");

exports.findAll = async (page, size, { keyword, state } = {}) => {
    const conditions = [];
    const params = [];

    if (keyword) {
        conditions.push("LOCATE(?, nickname) > 0");
        params.push(keyword);
    }

    if (state) {
        conditions.push("state = ?");
        params.push(state);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await pool.query(`SELECT * FROM User ${where} ORDER BY createdAt, id LIMIT ? OFFSET ?;`, [...params, size, (page - 1) * size]);
    const [[{ count }]] = await pool.query(`SELECT COUNT(*) AS count FROM User ${where}`, params);
    return { rows, count };
}

exports.findByEmail = async (email, conn = pool) => {
    const sql = "SELECT * FROM User WHERE email = ?";
    const [rows] = await conn.query(sql, [email]);
    return rows[0] ?? null;
}

exports.findByNickname = async (nickname, conn = pool) => {
    const sql = "SELECT * FROM User WHERE nickname = ?";
    const [rows] = await conn.query(sql, [nickname]);
    return rows[0] ?? null;
}

exports.findById = async (id, conn = pool) => {
    const sql = `SELECT U.*, ${PROFILE_IMG_SQL} AS imgUrl FROM User U WHERE U.id = ?`;
    const [rows] = await conn.query(sql, [id]);
    return rows[0] ?? null;
}

exports.findProfileImgUrl = async (userId, conn = pool) => {
    const sql = `SELECT ${PROFILE_IMG_SQL} AS imgUrl FROM User U WHERE U.id = ?`;
    const [rows] = await conn.query(sql, [userId]);
    return rows[0]?.imgUrl ?? null;
}

exports.create = async (json, conn = pool) => {
    const sql = `INSERT INTO User (email, password, nickname, role) VALUES (?,?,?,?)`;
    const params = [json.email, json.password, json.nickname, json.role];
    const [result] = await conn.query(sql, params);
    return exports.findById(result.insertId, conn);
}

const UPDATABLE = ["password", "nickname", "role", "state", "exp", "money"];

exports.update = async (id, json, conn = pool) => {
    const cols = UPDATABLE.filter((col) => json[col] !== undefined);
    if (cols.length > 0) {
        const sql = `UPDATE User SET ${cols.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`;
        await conn.query(sql, [...cols.map((col) => json[col]), id]);
    }
    return exports.findById(id, conn);
}

const ADDABLE = ["exp", "money"];

exports.addValue = async (id, json, conn = pool) => {
    const cols = ADDABLE.filter(col => json[col] !== undefined);
    if (cols.length > 0) {
        const sql = `UPDATE User SET ${cols.map(col => `${col} = ${col} + ?`).join(", ")} WHERE id = ?`;
        await conn.query(sql, [...cols.map(col => json[col]), id]);
    }
    return exports.findById(id, conn);
}

exports.findMyQuestions = async (page, size, userId, conn = pool) => {
    const where = "userId = ? AND isBlocked = 0";
    const sql = `
    SELECT Q.*, T.name AS tagName, M.name AS machineName,
        (SELECT COUNT(*) FROM QuestionLike QL
         WHERE QL.questionId = Q.id) AS likeCount,
        (SELECT COUNT(*) FROM Answer A
         WHERE A.questionId = Q.id) AS answerCount,
        EXISTS (
            SELECT 1 FROM Answer A
            WHERE A.questionId = Q.id AND A.isAccepted = 1
        ) AS solved
    FROM Question Q
    LEFT JOIN Tag T ON T.id = Q.tagId
    LEFT JOIN Machine M ON M.id = Q.machineId
    WHERE Q.userId = ? AND Q.isBlocked = 0
    ORDER BY Q.createdAt DESC, Q.id DESC
    LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [userId, size, (page - 1) * size]);
    const [[{ count }]] = await conn.query(`SELECT COUNT(*) AS count FROM Question WHERE ${where}`, [userId]);
    return { rows, count };
}

exports.findMyHeartQuestions = async (page, size, userId, conn = pool) => {
    const from = `
        FROM QuestionLike ql
        JOIN Question q ON ql.questionId = q.id
        WHERE ql.userId = ?
            AND q.isBlocked = 0
    `;
    const sql = `SELECT q.*, T.name AS tagName, M.name AS machineName,
    (SELECT COUNT(*) FROM QuestionLike QL WHERE QL.questionId = q.id) AS likeCount,
    (SELECT COUNT(*) FROM Answer A WHERE A.questionId = q.id) AS answerCount,
    EXISTS (SELECT 1 FROM Answer A WHERE A.questionId = q.id AND A.isAccepted = 1) AS solved
    ${from.replace('WHERE ql.userId', 'LEFT JOIN Tag T ON T.id = q.tagId LEFT JOIN Machine M ON M.id = q.machineId WHERE ql.userId')}
    ORDER BY ql.createdAt DESC, q.id DESC LIMIT ? OFFSET ?`;
    const [rows] = await conn.query(sql, [userId, size, (page - 1) * size]);
    const [[{ count }]] = await conn.query(`SELECT COUNT(*) AS count ${from}`, [userId]);
    return { rows, count };
}

exports.findMyIsAcceptedAnswers = async (page, size, userId, conn = pool) => {
    const where = "userId = ? AND isAccepted = 1";
    const sql = `
        SELECT *
        FROM Answer
        WHERE ${where}
        ORDER BY updatedAt DESC, id DESC
        LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [userId, size, (page - 1) * size]);
    const [[{ count }]] = await conn.query(`SELECT COUNT(*) AS count FROM Answer WHERE ${where}`, [userId]);
    return { rows, count };
}

exports.updateMyInfo = async (userId, nickname, conn = pool) => {
    const sql = `
        UPDATE User
        SET nickname = ?
        WHERE id = ?
    `;
    await conn.query(sql, [nickname, userId]);
    return exports.findById(userId, conn);
}

exports.findMyItems = async (userId, conn = pool) => {
    const sql = `
        SELECT i.*, iu.isPlaced, iu.eggExp, iu.isVisible
        FROM ItemUser iu
        JOIN Item i ON i.id = iu.itemId
        WHERE iu.userId = ?
            AND iu.isVisible = 1
    `;
    const [result] = await conn.query(sql, [userId]);
    return result;
}

exports.findMyPlacedItems = async (userId, conn = pool) => {
    const sql = `
        SELECT i.*, iu.isPlaced, iu.eggExp, iu.isVisible
        FROM ItemUser iu
        JOIN Item i ON i.id = iu.itemId
        WHERE iu.userId = ?
            AND iu.isPlaced = 1
            AND iu.isVisible = 1
    `;
    const [result] = await conn.query(sql, [userId]);
    return result;
}

exports.updatePlacedItem = async (userId, itemId, conn = pool) => {
    const [items] = await conn.query(`
        SELECT iu.isPlaced, iu.isVisible, i.category
        FROM ItemUser iu
        JOIN Item i ON i.id = iu.itemId
        WHERE iu.userId = ? AND iu.itemId = ?
        FOR UPDATE
    `, [userId, itemId]);
    const item = items[0];
    if (!item || Number(item.isVisible) !== 1) return null;

    if (item.isPlaced === 1) {
        await conn.query(`
            UPDATE ItemUser
            SET isPlaced = 0
            WHERE userId = ? AND itemId = ?
        `, [userId, itemId]);
    } else {
        await conn.query(`
            UPDATE ItemUser iu
            JOIN Item i ON i.id = iu.itemId
            SET iu.isPlaced = 0
            WHERE iu.userId = ? AND i.category = ?
        `, [userId, item.category]);
        await conn.query(`
            UPDATE ItemUser
            SET isPlaced = 1
            WHERE userId = ? AND itemId = ?
        `, [userId, itemId]);
    }

    const [rows] = await conn.query(`
        SELECT i.*, iu.isPlaced, iu.eggExp, iu.isVisible
        FROM ItemUser iu
        JOIN Item i ON i.id = iu.itemId
        WHERE iu.userId = ? AND iu.itemId = ?
    `, [userId, itemId]);
    return rows[0] ?? null;
}
