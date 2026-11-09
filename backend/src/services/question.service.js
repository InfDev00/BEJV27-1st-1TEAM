const Question = require("../model/question.model");
const questionRepo = require("../repositories/question.repository");
const { setNotFound, toPage } = require("../utils/util");

exports.getQuestionById = async (id) => {
    const row = await questionRepo.findById(id);
    if (!row) {
        const error = new Error("존재하지 않는 질문입니다.");
        error.status = 404;
        throw error;
    }
    return new Question(row);
};

exports.getAllQuestions = async (userId, page, size, sort) => {
    const sortOption = (sort === "latest" ? "createdAt DESC" : "createdAt");
    const limit = size;
    const offset = (page - 1) * size;

    const result = await questionRepo.findAll(userId, limit, offset, sortOption);
    return toPage(result, page, size, Question);
};

exports.getQuestionByTitle = async (title) => {
    const rows = await questionRepo.findByTitle(title);
    return rows.map((row) => new Question(row));
};

exports.create = async (question) => {
    const result = await questionRepo.create(question);
    return new Question(result);
};

exports.updateQuestionById = async (id, question) => {
    const updated = await questionRepo.updateById(id, question); // Todo : 본인 작성 게시물의 경우만 수정 가능
    if (!updated) throw setNotFound("존재하지 않는 질문입니다.");
    return new Question(updated);
};

exports.deleteQuestionById = async (id) => {
    const deleted = await questionRepo.deleteById(id);
    if (!deleted) throw setNotFound("존재하지 않는 질문입니다.");
    return new Question(deleted);
};