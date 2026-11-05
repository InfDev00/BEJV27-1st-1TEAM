const Question = require("../model/question.model");
const questionRepo = require("../repositories/question.repository");

exports.getAllQuestions = async () => {
    const rows = await questionRepo.findAll();
    return rows.map((row) => new Question(row));
};

exports.getAllPublishedQuestions = async () => {
    const rows = await questionRepo.findAllPublished();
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

exports.getQuestionsByUserId = async (userId) => {
    const rows = await questionRepo.findByUserId(userId);
    return rows.map((row) => new Question(row));
};

exports.createQuestion = async (question) => {
    const result = await questionRepo.create(question);
    return { id: result.insertId };
};

exports.updateQuestion = async (id, question) => {
    const affectedRows = await questionRepo.updateNormal(id, question);
    if (affectedRows === 0) {
        const error = new Error("존재하지 않는 질문입니다.");
        error.status = 404;
        throw error;
    }
    return affectedRows;
};