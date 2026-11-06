const Question = require("../model/question.model");
const questionRepo = require("../repositories/question.repository");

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

exports.getAllPublishedQuestions = async (userId, page, size, sort) => {
    const sortOption = (sort === "latest" ? "createdAt DESC" : "createdAt");
    const limit = size;
    const offset = (page - 1) * size;

    const rows = await questionRepo.findAllPublished(userId, limit, offset, sortOption);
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