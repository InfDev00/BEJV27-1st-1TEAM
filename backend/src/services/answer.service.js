const answerRepo = require("../repositories/answer.repository");
const Answer = require("../model/answer.model");

function setNotFound(msg) {
    const error = new Error(msg);
    error.status = 404;
    return error;
}

function toPage(result, page, size) {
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

exports.getAnswersByQuestionId = async (page, size, questionId) => {
    const result = await answerRepo.findAllByQuestionId(page, size, questionId);
    return toPage(result, page, size);
}

exports.getAnswersByUserId = async (page, size, userId) => {
    const result = await answerRepo.findAllByUserId(page, size, userId);
    return toPage(result, page, size);
}

exports.getAnswerById = async (id) => {
    const result = await answerRepo.findById(id);
    return result ? new Answer(result) : null;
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
    // 추후 트랜잭션으로 개선
    const answers = await answerRepo.findAll(answer.questionId);
    const acceptedCount = answers.filter(a => a.isAccepted === 1).length;
    if (acceptedCount !== 0) {
        const error = new Error("이미 채택된 답변이 있는 질문입니다.");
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