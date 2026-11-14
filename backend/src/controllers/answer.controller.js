const answerService = require("../services/answer.service");
const { getPaging, setMsg } = require("../utils/util");

const getAnswersByQuestionId = async (req, res) => {
    const { questionId } = req.params;
    const { page, size } = getPaging(req.query);

    const { data, pagination } = await answerService.getAnswersByQuestionId(page, size, questionId);
    setMsg(res, "답변 조회 성공", data, pagination);
}

const createAnswer = async (req, res) => {
    const { questionId } = req.params;
    const userId = req.user.id;
    const { content } = req.body;

    const answer = await answerService.createAnswer(userId, questionId, content);
    setMsg(res.status(201), "답변 생성 성공", answer);
}

// req.question / req.answer 는 validation 미들웨어가 검증 후 넣어 둔 행
const updateAnswer = async (req, res) => {
    const updated = await answerService.updateAnswer(req.answer, req.body.content);
    res.json({ message: "답변 수정 성공", data: updated });
}

const acceptAnswer = async (req, res) => {
    // 채택 여부 확인 + 채택 + 보상 지급은 service 에서 처리
    const updated = await answerService.acceptAnswer(req.question, req.params.answerId);
    res.json({ message: "답변 채택 성공", data: updated });
}

const deleteAnswer = async (req, res) => {
    const deleted = await answerService.deleteAnswer(req.answer);
    res.json({ message: "답변 삭제 성공", data: deleted });
}

module.exports = { getAnswersByQuestionId, createAnswer, updateAnswer, acceptAnswer, deleteAnswer }