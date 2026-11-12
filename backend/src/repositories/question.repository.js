const pool = require("../config/db");

exports.findById = async (id, userId, conn = pool) => {
    const sql = `
        SELECT 
            Q.id,

            U.id userId,
            U.nickname AS userNickname,
            (
                SELECT I.imgUrl
                FROM ItemUser IU
                JOIN Item I
                  ON I.id = IU.itemId
                WHERE IU.userId = U.id
                  AND IU.isPlaced = 1
                  AND I.category = 'EGG'
                  LIMIT 1
            ) AS profileImgUrl,
            U.exp,

            Q.title,
            Q.content,
            Q.tagId,
        Q.machineId,
        T.name AS tagName,
        M.name AS machineName,
            Q.viewCount,

            (
                SELECT COUNT(*)
                FROM QuestionLike QL
                WHERE QL.questionId = Q.id
            ) AS likeCount,

            (
                SELECT COUNT(*)
                FROM Answer A
                WHERE A.questionId = Q.id
            ) AS answerCount,

            EXISTS (
                SELECT 1
                FROM Answer A
                WHERE A.questionId = Q.id
                  AND A.isAccepted = 1
            ) AS solved,

            EXISTS (
                SELECT 1
                FROM QuestionLike QL
                WHERE QL.questionId = Q.id
                  AND QL.userId = ?
            ) AS isLiked,

            Q.isMVP,
            Q.isBlocked,
            Q.imgUrl,
            Q.createdAt,
            Q.updatedAt
        FROM Question Q
        LEFT JOIN Tag T ON T.id = Q.tagId
        LEFT JOIN Machine M ON M.id = Q.machineId
        JOIN User U ON U.id = Q.userId
        WHERE Q.id = ?
    `;
    const [rows] = await conn.query(sql, [userId, id]);
    return rows[0] ?? null;
}

exports.findAllByUserId = async (page, size, userId, conn = pool) => {
    const sql = `
    SELECT Q.*,
        T.name AS tagName,
        (SELECT COUNT(*)
         FROM QuestionLike QL
         WHERE QL.questionId = Q.id) AS likeCount,
        (SELECT COUNT(*)
         FROM Answer A
         WHERE A.questionId = Q.id) AS answerCount,
        EXISTS (
            SELECT 1
            FROM Answer A
            WHERE A.questionId = Q.id
              AND A.isAccepted = 1
        ) AS solved
    FROM Question Q
    LEFT JOIN Tag T ON T.id = Q.tagId
    WHERE Q.userId = ?
    ORDER BY Q.createdAt DESC, Q.id DESC
    LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [userId, size, (page - 1) * size]);

    const sql2 = "SELECT COUNT(*) AS count FROM Question WHERE userId = ?";
    const [[{ count }]] = await conn.query(sql2, [userId]);
    return { rows, count };
}

exports.findAll = async (page, size, userId, myId, sort, mvpOnly = false, status = "all", keyword="", conn = pool) => {
    let sortOption;

    if (sort === "likes") {
    sortOption = "likeCount DESC, Q.createdAt DESC, Q.id DESC";
    } else if (sort === "oldest") {
    sortOption = "Q.createdAt ASC, Q.id ASC";
    } else {
    sortOption = "Q.createdAt DESC, Q.id DESC";
    }
    const condition = ["q.isBlocked = 0"];
    const params = []; // SQL 쿼리에서 사용할 파라미터 배열


    if (keyword) {
        condition.push("q.title LIKE ?");
        params.push(`%${keyword}%`);
    }
    if (userId > 0) {
        condition.push("q.userId = ?");
        params.push(userId);
    }
    if (mvpOnly) {
        condition.push("q.isMVP = 1");
    }
    if (status === "solved") {
        condition.push(`
            EXISTS (
                SELECT 1
                FROM Answer A
                WHERE A.questionId = q.id
                  AND A.isAccepted = 1
            )
        `);
    }
    
    if (status === "unsolved") {
        condition.push(`
            NOT EXISTS (
                SELECT 1
                FROM Answer A
                WHERE A.questionId = q.id
                  AND A.isAccepted = 1
            )
        `);
    }
    const where = condition.join(" AND ");

    const sql = `
        SELECT 
            Q.id,

            U.id userId,
            U.nickname AS userNickname,
            (
                SELECT I.imgUrl
                FROM ItemUser IU
                JOIN Item I
                  ON I.id = IU.itemId
                WHERE IU.userId = U.id
                  AND IU.isPlaced = 1
                  AND I.category = 'EGG'
                  LIMIT 1
            ) AS profileImgUrl,
            U.exp,

            Q.title,
            Q.content,
            Q.tagId,
            Q.machineId,
            T.name AS tagName,
            M.name AS machineName,
            Q.viewCount,

            (
                SELECT COUNT(*)
                FROM QuestionLike QL
                WHERE QL.questionId = Q.id
            ) AS likeCount,

            (
                SELECT COUNT(*)
                FROM Answer A
                WHERE A.questionId = Q.id
            ) AS answerCount,

            EXISTS (
                SELECT 1
                FROM QuestionLike QL
                WHERE QL.questionId = Q.id
                  AND QL.userId = ?
            ) AS isLiked,

            EXISTS (
                SELECT 1
                FROM Answer A
                WHERE A.questionId = Q.id
                  AND A.isAccepted = 1
            ) AS solved,

            Q.isMVP,
            Q.isBlocked,
            Q.imgUrl,
            Q.createdAt,
            Q.updatedAt
        FROM Question Q
        LEFT JOIN Tag T ON T.id = Q.tagId
        LEFT JOIN Machine M ON M.id = Q.machineId
        JOIN User U ON U.id = Q.userId
        WHERE ${where}
        ORDER BY ${sortOption}
        LIMIT ? OFFSET ?
    `;
    const [rows] = await conn.query(sql, [myId, ...params, size, (page - 1) * size]);

    const sql2 = `SELECT COUNT(*) AS count FROM Question q WHERE ${where}`;
    const [[{ count }]] = await conn.query(sql2, params);
    return { rows, count };
};

exports.findAllByMVP = async (page, size, conn = pool) => {
    const sql1 = `
    SELECT Q.*,
        (SELECT COUNT(*)
         FROM QuestionLike QL
         WHERE QL.questionId = Q.id) AS likeCount
    FROM Question Q
    WHERE Q.isMVP = 1 AND Q.isBlocked = 0
    ORDER BY likeCount DESC, Q.createdAt DESC, Q.id DESC
    LIMIT ? OFFSET ?`;
    const sql2 = `SELECT COUNT(*) AS count FROM Question WHERE isMVP = 1 AND isBlocked = 0`;

    const [[rows], [[{ count }]]] = await Promise.all([
        conn.query(sql1, [size, (page - 1) * size]), conn.query(sql2)
    ]);

    return { rows, count };
}

exports.findByTitle = async (page, size, title, conn = pool) => {
    // 공개 질문만 검색 (차단 제외)
    const where = "title LIKE ? AND isBlocked = 0";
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
            imgUrl,
            tagId,
            machineId
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const params = [
        question.userId,
        question.title,
        question.content,
        question.imgUrl ?? null,
        question.tagId ?? null,
        question.machineId ?? null
    ];

    const [result] = await conn.query(sql, params);
    return exports.findById(result.insertId, 0, conn);
};

const NORMAL_UPDATABLE = ["title", "content", "imgUrl","tagId", "machineId"];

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
    return exports.findById(id, 0, conn);
}

exports.addViewCount = async (id, conn = pool) => {
    const sql = `UPDATE Question SET viewCount = viewCount + 1 WHERE id = ?`;
    await conn.query(sql, [id]);
}

exports.deleteById = async (id, conn = pool) => {
    const question = await exports.findById(id, 0, conn);
    if (!question) return null;

    const sql = `
        DELETE FROM Question
        WHERE id = ?
    `;
    await conn.query(sql, [id]);
    return question;
}

exports.updateMVP = async (id, isMVP, conn = pool) => {
    const sql = `
    UPDATE Question
    SET isMVP = ?
    WHERE id = ? AND isMVP <> ?`;
    const [result] = await conn.query(sql, [isMVP, id, isMVP]);
    if (result.affectedRows === 0) return null;
    return exports.findById(id, 0, conn);
}

exports.createLike = async (userId, questionId, conn = pool) => {
    const sql = `INSERT INTO QuestionLike (userId, questionId) VALUES (?, ?)`;
    await conn.query(sql, [userId, questionId]);
}

exports.deleteLike = async (userId, questionId, conn = pool) => {
    const sql = `DELETE FROM QuestionLike WHERE userId = ? AND questionId = ?`;
    const [result] = await conn.query(sql, [userId, questionId]);
    return result.affectedRows;
}