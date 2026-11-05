const answerService = require("../services/answer.service");

const getList = async (req, res) => {
    const { page, size, questionId } = req.body;

    const answers = await answerService.getAnswers(page, size, questionId);
    res.json(answers);
}

const createAnswer = async (req, res) => {
    const { userId, questionId, content } = req.body;

    const answer = await answerService.createAnswer(userId, questionId, content);
    res.json(answer);
}

const updateAnswer = async (req, res) => {
    const { id, content } = req.body;

    // 답변 수정 개수 반환
    const updated = await answerService.updateAnswer(id, content);
    res.json({ message: "답변 수정 성공", result: updated });
}

const acceptAnswer = async (req, res) => {
    const { id } = req.body;

    const updated = await answerService.acceptAnswer(id);
    res.json({ message: "답변 채택 성공", result: updated });
}

const deleteAnswer = async (req, res) => {
    const { id } = req.body;

    // 답변 삭제 개수 반환
    const deleted = await answerService.deleteAnswer(id);
    res.json({ message: "답변 삭제 성공", result: deleted });
}

module.exports = { getList, createAnswer, updateAnswer, acceptAnswer, deleteAnswer }