// 질문 입력 검증 + 질문 조회·상태 검증 (조회한 행은 req.question 으로 전달)
const USER_ROLE = require("../../constants/userRole");
const questionRepo = require("../../repositories/question.repository");
const { sendError, toStr, isBlank, isPositiveInt } = require("../../utils/util");

const validateQuestion = (req, res, next) => {
    const title = toStr(req.body?.title);
    const content = toStr(req.body?.content);

    if (isBlank(title)) {
        return sendError(res, 400, "질문 제목을 입력해 주세요");
    }

    if (title.trim().length < 2) {
        return sendError(res, 400, "질문 제목은 2글자 이상 입력해 주세요");
    }

    if (isBlank(content)) {
        return sendError(res, 400, "질문 내용을 입력해 주세요");
    }

    req.body.title = title;       // 이후 계층에는 문자열만 전달
    req.body.content = content;
    next();
}

// 질문 목록 query: userId(선택) 는 양의 정수, sort(선택) 는 문자열
const validateQuestionQuery = (req, res, next) => {
    const { userId, sort } = req.query;

    if (userId !== undefined && userId !== "" && !isPositiveInt(userId)) {
        return sendError(res, 400, "올바른 형식의 userId를 입력해 주세요");
    }
    if (sort !== undefined && typeof sort !== "string") {
        return sendError(res, 400, "올바른 형식의 sort를 입력해 주세요");
    }
    next();
}

// :questionId(또는 :id) 질문이 있고(404) 로그인 유저가 작성자인지(403) 확인. 조회한 행은 req.question
const validateQuestionOwner = async (req, res, next) => {
    const question = await questionRepo.findById(req.params.questionId ?? req.params.id);

    if (!question) {
        return sendError(res, 404, "존재하지 않는 질문입니다.");
    }

    const isOwner = Number(question.userId) === Number(req.user.id);
    const isAdmin = req.user.role === USER_ROLE.ADMIN;

    if (!isOwner && !isAdmin) {
        return sendError(res, 403, "질문 삭제 또는 수정 권한이 없습니다.");
    }
    req.question = question;
    next();
};

module.exports = { validateQuestion, validateQuestionQuery, validateQuestionOwner };
