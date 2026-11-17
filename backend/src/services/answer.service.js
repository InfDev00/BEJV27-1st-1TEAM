// 질문·답변 작성자 확인은 validation(validateQuestionOwner·validateAnswerOwner)에서 처리
const answerRepo = require("../repositories/answer.repository");
const questionRepo = require("../repositories/question.repository");
const userRepo = require("../repositories/user.repository");
const Answer = require("../model/answer.model");
const pool = require("../config/db");
const { setError, toPage } = require("../utils/util");
const shopService = require("./shop.service");

// 답변 작업이 가능한 질문인지: 없는 질문 + 차단 질문은 불가 (존재 여부를 숨기려 모두 404)
function assertOpenQuestion(question) {
    if (!question || question.isBlocked) {
        throw setError(404, "존재하지 않는 질문입니다.");
    }
}

exports.getAnswersByQuestionId = async (page, size, questionId) => {
    const result = await answerRepo.findAllByQuestionId(page, size, questionId);
    return toPage(result, page, size, Answer);
}

exports.createAnswer = async (userId, questionId, content) => {
    assertOpenQuestion(await questionRepo.findById(questionId));

    const result = await answerRepo.create({ userId, questionId, content });
    return new Answer(result);
}

// answer: validateAnswerOwner 가 조회한 답변 행
exports.updateAnswer = async (answer, content) => {
    assertOpenQuestion(await questionRepo.findById(answer.questionId));

    const updated = await answerRepo.update(answer.id, { content });
    return new Answer(updated);
}

// question: validateQuestionOwner 가 조회한 질문 행
exports.acceptAnswer = async (question, answerId) => {
    assertOpenQuestion(question);

    const answer = await answerRepo.findById(answerId);
    if (!answer) throw setError(404, "답변을 찾을 수 없습니다.");
    if (answer.questionId !== question.id) throw setError(403, "질문의 답변이 아닙니다.");
    if (question.userId === answer.userId) {
        throw setError(403, "본인이 작성한 답변을 채택할 수 없습니다.");
    }

    // 임의의 보상 값. 추후 수정 예정
    const updated = await pool.withTransaction(async (conn) => {
        await questionRepo.lockById(question.id, conn);
        // 이미 채택된 답변 확인은 작업 직전에 해야 해서 service 에 둔다
        const answers = await answerRepo.findAll(question.id, conn);
        if (answers.some(a => a.isAccepted === 1)) {
            throw setError(400, "이미 채택된 답변이 있는 질문입니다.");
        }
        const updated = await answerRepo.update(answer.id, { isAccepted: 1 }, conn);
        await userRepo.addValue(answer.userId, { exp: 10, money: 10 }, conn);
        await shopService.growEgg(answer.userId, 10, conn);
        return updated;
    });
    return new Answer(updated);
}

// answer: validateAnswerOwner 가 조회한 답변 행
exports.deleteAnswer = async (answer) => {
    assertOpenQuestion(await questionRepo.findById(answer.questionId));

    const deleted = await answerRepo.delete(answer.id);
    return new Answer(deleted);
}
