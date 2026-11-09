const answerRepo = require("../repositories/answer.repository");
const questionRepo = require("../repositories/question.repository");
const userRepo = require("../repositories/user.repository");
const Answer = require("../model/answer.model");
const pool = require("../config/db");
const { setError, toPage } = require("../utils/util");

// 답변 작성·수정·삭제·채택이 가능한 질문인지 확인
// 없는 질문 + 차단·임시저장 질문은 불가 (존재 여부를 숨기려 모두 404)
async function findOpenQuestion(questionId) {
    const question = await questionRepo.findById(questionId);
    if (!question || question.isBlocked || question.isDrafted) {
        throw setError(404, "존재하지 않는 질문입니다.");
    }
    return question;
}

// 답변 존재(404) + 해당 질문의 답변인지(403) 확인
async function findAnswerOfQuestion(answerId, questionId) {
    const answer = await answerRepo.findById(answerId);
    if (!answer) throw setError(404, "답변을 찾을 수 없습니다.");
    if (answer.questionId !== Number(questionId)) throw setError(403, "질문의 답변이 아닙니다.");
    return answer;
}

exports.getAnswersByQuestionId = async (page, size, questionId) => {
    const result = await answerRepo.findAllByQuestionId(page, size, questionId);
    return toPage(result, page, size, Answer);
}

exports.createAnswer = async (userId, questionId, content) => {
    await findOpenQuestion(questionId);

    const result = await answerRepo.create({ userId, questionId, content });
    return new Answer(result);
}

exports.updateAnswer = async (id, questionId, userId, content) => {
    await findOpenQuestion(questionId);
    const answer = await findAnswerOfQuestion(id, questionId);
    if (answer.userId !== userId) throw setError(403, "본인 답변이 아닙니다.");

    const updated = await answerRepo.update(id, { content });
    return new Answer(updated);
}

exports.acceptAnswer = async (id, questionId, userId) => {
    const question = await findOpenQuestion(questionId);
    if (question.userId !== userId) throw setError(403, "본인 질문이 아닙니다.");

    const answer = await findAnswerOfQuestion(id, questionId);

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

exports.deleteAnswer = async (id, questionId, userId) => {
    await findOpenQuestion(questionId);
    const answer = await findAnswerOfQuestion(id, questionId);
    if (answer.userId !== userId) throw setError(403, "본인 답변이 아닙니다.");

    const deleted = await answerRepo.delete(id);
    return new Answer(deleted);
}