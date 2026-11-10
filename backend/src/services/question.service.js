const pool = require("../config/db");
const Question = require("../model/question.model");
const questionRepo = require("../repositories/question.repository");
const { setError, toPage } = require("../utils/util");
// 수정·삭제의 질문 존재·작성자 확인은 validation(validateQuestionOwner)에서 처리

exports.getQuestionById = async (id) => {
    const row = await pool.withTransaction(async (conn) => {
        const row = await questionRepo.findById(id, conn);
        await questionRepo.addViewCount(id, conn);
        return row;
    })
    if (!row) {
        const error = new Error("존재하지 않는 질문입니다.");
        error.status = 404;
        throw error;
    }
    return new Question(row);
};

exports.getAllQuestions = async (page, size, userId, sort) => {
    const sortOption = (sort === "latest" ? "createdAt DESC" : "createdAt");

    const result = await questionRepo.findAll(page, size, userId, sortOption);
    return toPage(result, page, size, Question);
};

exports.getQuestionByTitle = async (page, size, title) => {
    const result = await questionRepo.findByTitle(page, size, title);
    return toPage(result, page, size, Question);
};

exports.getAllQuestionsByMVP = async (page, size) => {
    const result = await questionRepo.findAllByMVP(page, size);
    return toPage(result, page, size, Question);
}

exports.create = async (question) => {
    const result = await questionRepo.create(question);
    return new Question(result);
};

exports.updateQuestionById = async (id, question) => {
    const updated = await questionRepo.updateById(id, question);
    if (!updated) throw setError(404, "존재하지 않는 질문입니다.");
    return new Question(updated);
};

exports.deleteQuestionById = async (id) => {
    const deleted = await questionRepo.deleteById(id);
    if (!deleted) throw setError(404, "존재하지 않는 질문입니다.");
    return new Question(deleted);
};

exports.createLike = async (userId, questionId) => {
    const json = await questionRepo.findById(questionId);
    if (!json || json.isBlocked) throw setError(404, "존재하지 않는 질문입니다");
    // 동일 사용자/유저가 좋아요 시도시 에러 발생
    try {
        await questionRepo.createLike(userId, questionId);
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") throw setError(409, "이미 좋아요한 질문입니다.");
        throw err;
    }
    return new Question(json);
}

exports.deleteLike = async (userId, questionId) => {
    const json = await questionRepo.findById(questionId);
    if (!json || json.isBlocked) throw setError(404, "존재하지 않는 질문입니다");

    const affectedRows = await questionRepo.deleteLike(userId, questionId);
    if (affectedRows === 0) throw setError(404, "좋아요하지 않은 질문입니다.");

    return new Question(json);
}