const pool = require("../config/db")
const Question = require("../model/question.model");
const questionRepo = require("../repositories/question.repository");
const mvpHistoryRepo = require("../repositories/mvpHistory.repository");
const userRepo = require("../repositories/user.repository");

exports.getAllQuestions = async () => {
    const rows = await questionRepo.findAll();
    return rows.map((row) => new Question(row));
};

exports.getQuestionById = async (id) => {
    const row = await questionRepo.findById(id);
    if (!row) {
        const error = new Error("존재하지 않는 질문입니다.");
        error.status = 404;
        throw error;
    }
    return new Question(row);
};

exports.getAllQuestionsByUserId = async (page, size, userId) => {
    const result = await questionRepo.findAllByUserId(page, size, userId);
    return {
        data: result.rows.map(row => new Question(row)),
        pagination: {
            page: page,
            size: size,
            totalCount: result.count,
            totalPage: Math.ceil(result.count / size)
        }
    };
}

exports.getAllPublishedQuestions = async (userId, page = "1", pageSize = "10", sort = "latest") => {
    const rows = await questionRepo.findAllPublished(userId, page, pageSize, sort);
    return rows.map((row) => new Question(row));
};

exports.getQuestionByTitle = async (title) => {
    const rows = await questionRepo.findByTitle(title);
    return rows.map((row) => new Question(row));
};

exports.createQuestion = async (question) => {
    const result = await questionRepo.createQuestion(question);
    return { id: result.insertId };
};

exports.updateQuestionById = async (id, question) => {
    const affectedRows = await questionRepo.updateQuestionById(id, question); // Todo : 본인 작성 게시물의 경우만 수정 가능 
    if (affectedRows === 0) {
        const error = new Error("존재하지 않는 질문입니다.");
        error.status = 404;
        throw error;
    }
    return affectedRows;
};

exports.deleteQuestionById = async (id) => {
    const affectedRows = await questionRepo.deleteQuestionById(id);
    if (affectedRows === 0) {
        const error = new Error("존재하지 않는 질문입니다.");
        error.status = 404;
        throw error;
    }
    return affectedRows;
};

exports.setMVPQuestion = async (id) => {
    const affectedRows = await pool.withTransaction(async (conn) => {
        const question = await questionRepo.findById(id, conn);
        if (!question) {
            const error = new Error("존재하지 않는 질문입니다.");
            error.status = 404;
            throw error;
        }
        const updated = await questionRepo.updateQuestionMVP(id, conn);
        const isFirstMVP = !(await mvpHistoryRepo.findByQuestionId(id, conn));

        await mvpHistoryRepo.create(id, conn);
        if (isFirstMVP) {
            await userRepo.addValue(question.userId, { money: 10 }, conn);
        }
        return updated;
    });

    return affectedRows;
}