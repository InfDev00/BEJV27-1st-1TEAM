const answerRepo = require("../repositories/answer.repository");
const userRepo = require("../repositories/user.repository");
const Answer = require("../model/answer.model");
const pool = require("../config/db");
const { setNotFound, toPage } = require("../utils/util");

exports.getAnswersByQuestionId = async (page, size, questionId) => {
    const result = await answerRepo.findAllByQuestionId(page, size, questionId);
    return toPage(result, page, size, Answer);
}

exports.getAnswerById = async (id) => {
    const result = await answerRepo.findById(id);
    return result ? new Answer(result) : null;
}

exports.createAnswer = async (userId, questionId, content) => {
    const result = await answerRepo.create({ userId, questionId, content });
    return new Answer(result);
}

exports.updateAnswer = async (id, content) => {
    const answer = await answerRepo.findById(id);

    if (!answer) {
        throw setNotFound("답변을 찾을 수 없습니다.");
    }

    const updated = await answerRepo.update(id, { content });
    return new Answer(updated);
}

exports.acceptAnswer = async (id) => {
    const answer = await answerRepo.findById(id);

    if (!answer) {
        throw setNotFound("답변을 찾을 수 없습니다.");
    }

    const answers = await answerRepo.findAll(answer.questionId);
    const acceptedCount = answers.filter(a => a.isAccepted === 1).length;
    if (acceptedCount !== 0) {
        const error = new Error("이미 채택된 답변이 있는 질문입니다.");
        error.status = 400;
        throw error;
    }

    // 임의의 보상 값. 추후 수정 예정
    const updated = await pool.withTransaction(async (conn) => {
        const updated = await answerRepo.update(id, { isAccepted: 1 }, conn);
        await userRepo.addValue(answer.userId, { exp: 10, money: 10 }, conn);
        return updated;
    });
    return new Answer(updated);
}

exports.deleteAnswer = async (id) => {
    const answer = await answerRepo.findById(id);

    if (!answer) {
        throw setNotFound("답변을 찾을 수 없습니다.");
    }

    const deleted = await answerRepo.delete(id);
    return new Answer(deleted);
}