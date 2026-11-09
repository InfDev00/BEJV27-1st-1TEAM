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
    const { answerId } = req.params;
    const { content } = req.body;

    // 답변 수정 개수 반환
    const updated = await answerService.updateAnswer(answerId, content);
    res.json({ message: "답변 수정 성공", data: updated });
}

const acceptAnswer = async (req, res) => {
    const { answerId } = req.params;

    // 채택 + 보상 지급은 service 에서 트랜잭션으로 처리
    const updated = await answerService.acceptAnswer(answerId);

    res.json({ message: "답변 채택 성공", data: updated });
}

const deleteAnswer = async (req, res) => {
    const { answerId } = req.params;
    // 답변 삭제 개수 반환
    const deleted = await answerService.deleteAnswer(answerId);
    res.json({ message: "답변 삭제 성공", data: deleted });
}

module.exports = { getAnswersByQuestionId, createAnswer, updateAnswer, acceptAnswer, deleteAnswer }