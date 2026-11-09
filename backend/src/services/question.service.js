const Question = require("../model/question.model");
const questionRepo = require("../repositories/question.repository");
const { setError, toPage } = require("../utils/util");

// 질문 존재(404) + 작성자 본인인지(403) 확인
async function findOwnQuestion(id, userId) {
    const question = await questionRepo.findById(id);
    if (!question) throw setError(404, "존재하지 않는 질문입니다.");
    if (question.userId !== userId) throw setError(403, "본인 질문이 아닙니다.");
    return question;
}

exports.getQuestionById = async (id) => {
    const row = await questionRepo.findById(id);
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

exports.create = async (question) => {
    const result = await questionRepo.create(question);
    return new Question(result);
};

exports.updateQuestionById = async (id, userId, question) => {
    await findOwnQuestion(id, userId);
    const updated = await questionRepo.updateById(id, question);
    if (!updated) throw setError(404, "존재하지 않는 질문입니다.");
    return new Question(updated);
};

exports.deleteQuestionById = async (id, userId) => {
    await findOwnQuestion(id, userId);
    const deleted = await questionRepo.deleteById(id);
    if (!deleted) throw setError(404, "존재하지 않는 질문입니다.");
    return new Question(deleted);
};