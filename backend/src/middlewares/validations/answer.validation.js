// 답변 입력 검증 + 답변 조회 검증 (조회한 행은 req.answer 로 전달)
const answerRepo = require("../../repositories/answer.repository");
const { sendError, toStr, isBlank } = require("../../utils/util");

const validateAnswer = (req, res, next) => {
    const content = toStr(req.body?.content);

    if (isBlank(content)) {
        return sendError(res, 400, "답변 내용을 입력해 주세요");
    }

    req.body.content = content;   // 이후 계층에는 문자열만 전달
    next();
}

// :answerId 답변이 있고(404) :questionId 의 답변이며(403) 로그인 유저가 작성자인지(403) 확인. 조회한 행은 req.answer
const validateAnswerOwner = async (req, res, next) => {
    const answer = await answerRepo.findById(req.params.answerId);
    if (!answer) return sendError(res, 404, "답변을 찾을 수 없습니다.");
    if (answer.questionId !== Number(req.params.questionId)) return sendError(res, 403, "질문의 답변이 아닙니다.");
    if (answer.userId !== req.user.id) return sendError(res, 403, "본인 답변이 아닙니다.");

    req.answer = answer;
    next();
}

module.exports = { validateAnswer, validateAnswerOwner };
