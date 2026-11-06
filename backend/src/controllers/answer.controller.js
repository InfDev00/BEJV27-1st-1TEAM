const answerService = require("../services/answer.service");
const userService = require("../services/user.service");

const getAnswers = async (req, res) => {
    const { questionId } = req.params;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const size = Math.min(Math.max(parseInt(req.query.size) || 10, 1), 100);

    const answers = await answerService.getAnswers(page, size, questionId);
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
    res.json({ message: "답변 수정 성공", result: updated });
}

const acceptAnswer = async (req, res) => {
    const { answerId } = req.params;

    const updated = await answerService.acceptAnswer(answerId);

    const answer = await answerService.getAnswerById(answerId);

    // 임의의 값. 추후 수정 예정
    await Promise.all([
        userService.updateUserExp(answer.userId, 10),
        userService.updateUserMoney(answer.userId, 10)
    ]);

    res.json({ message: "답변 채택 성공", result: updated });
}

const deleteAnswer = async (req, res) => {
    const { answerId } = req.params;
    // 답변 삭제 개수 반환
    const deleted = await answerService.deleteAnswer(answerId);
    res.json({ message: "답변 삭제 성공", result: deleted });
}

module.exports = { getAnswers, createAnswer, updateAnswer, acceptAnswer, deleteAnswer }