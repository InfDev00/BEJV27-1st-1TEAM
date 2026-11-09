const answerService = require("../services/answer.service");
const { getPaging } = require("../utils/util");

const getAnswersByQuestionId = async (req, res) => {
    const { questionId } = req.params;
    const { page, size } = getPaging(req.query);

    const answers = await answerService.getAnswersByQuestionId(page, size, questionId);
    res.json(answers);
}

const createAnswer = async (req, res) => {
    const { questionId } = req.params;
    const userId = req.user.id;
    const { content } = req.body;

    const answer = await answerService.createAnswer(userId, questionId, content);
    res.status(201).json(answer);
}

const updateAnswer = async (req, res) => {
    const { questionId, answerId } = req.params;
    const { content } = req.body;

    const updated = await answerService.updateAnswer(answerId, questionId, req.user.id, content);
    res.json({ message: "답변 수정 성공", data: updated });
}

const acceptAnswer = async (req, res) => {
    const { questionId, answerId } = req.params;

    // 소유권 확인 + 채택 + 보상 지급은 service 에서 처리
    const updated = await answerService.acceptAnswer(answerId, questionId, req.user.id);

    res.json({ message: "답변 채택 성공", data: updated });
}

const deleteAnswer = async (req, res) => {
    const { questionId, answerId } = req.params;
    const deleted = await answerService.deleteAnswer(answerId, questionId, req.user.id);
    res.json({ message: "답변 삭제 성공", data: deleted });
}

module.exports = { getAnswersByQuestionId, createAnswer, updateAnswer, acceptAnswer, deleteAnswer }