const answerRepo = require("../repositories/answer.repository");
const Answer = require("../model/answer.model");

function setNotFound(msg) {
    const error = new Error(msg);
    error.status = 404;
    return error;
}

exports.getAnswers = async (page, size, questionId) => {
    const result = await answerRepo.findAllByQuestionId(page, size, questionId);

    return {
        data: result.rows.map(row => new Answer(row)),
        pagination: {
            page: page,
            size: size,
            totalCount: result.count,
            totalPage: Math.ceil(result.count / size)
        }
    };
}

exports.getAnswerById = async (id) => {
    const result = await answerRepo.findById(id);
    return new Answer(result);
}

exports.createAnswer = async (userId, questionId, content) => {
    const result = await answerRepo.create({ userId, questionId, content });

    const json = await answerRepo.findById(result.insertId);
    return new Answer(json);
}

exports.updateAnswer = async (id, content) => {
    const answer = await answerRepo.findById(id);

    if (!answer) {
        throw setNotFound("답변을 찾을 수 없습니다.");
    }

    return await answerRepo.update(id, { content });
}

exports.acceptAnswer = async (id) => {
    const answer = await answerRepo.findById(id);

    if (!answer) {
        throw setNotFound("답변을 찾을 수 없습니다.");
    }
    if (answer.isAccepted === 1) {
        const error = new Error("이미 채택된 답변입니다.");
        error.status = 400;
        throw error;
    }

    return await answerRepo.update(id, { isAccepted: 1 });
}

exports.deleteAnswer = async (id) => {
    const answer = await answerRepo.findById(id);

    if (!answer) {
        throw setNotFound("답변을 찾을 수 없습니다.");
    }

    return await answerRepo.delete(id);
}