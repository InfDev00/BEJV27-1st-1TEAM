const answerService = require("../services/answer.service");
const questionService = require("../services/question.service");

function setError(res, code, msg) {
    return res.status(code).json({ error: msg });
}

const isBlank = (v) => !v || v.trim() === "";

const regexNickname = /^[가-힣a-zA-Z0-9]{2,30}$/;
const regexPassword = /^\S{8,20}$/;

const validateRegister = (req, res, next) => {
    const { email, nickname, password } = req.body ?? {};

    if (isBlank(email)) {
        return setError(res, 400, "이메일을 입력해 주세요");
    }
    if (isBlank(nickname)) {
        return setError(res, 400, "이름을 입력해 주세요");
    }
    if (!regexNickname.test(nickname)) {
        return setError(res, 400, "이름은 한글,영문,숫자로 2글자 이상 입력해 주세요");
    }
    if (isBlank(password)) {
        return setError(res, 400, "비밀번호를 입력해 주세요");
    }
    if (!regexPassword.test(password)) {
        return setError(res, 400, "비밀번호는 공백 없이 8글자 이상 입력해 주세요");
    }
    next();
}

const validateLogin = (req, res, next) => {
    const { email, password } = req.body ?? {};

    if (isBlank(email)) {
        return setError(res, 400, "이메일을 입력해 주세요");
    }
    if (isBlank(password)) {
        return setError(res, 400, "비밀번호를 입력해 주세요");
    }
    next();
}

const validateAnswerOwner = async (req, res, next) => {
    const { answerId } = req.params;
    const userId = req.user.id;

    const answer = await answerService.getAnswerById(answerId);

    if (!answer) {
        return setError(res, 404, "답변을 찾을 수 없습니다.");
    }
    if (answer.userId !== userId) {
        return setError(res, 403, "본인 답변이 아닙니다.");
    }
    next();
}

const validateQuestionOwner = async (req, res, next) => {
    const { questionId } = req.params;
    const userId = req.user.id;

    const question = await questionService.getQuestionById(questionId);

    if (question?.userId !== userId) {
        return setError(res, 403, "본인 질문이 아닙니다.");
    }
    next();
}

const validateQuestion = async (req, res, next) => {
    const { questionId } = req.params;

    const question = await questionService.getQuestionById(questionId);

    if (question.isBlocked || question.isDrafted) {
        return setError(res, 403, "접근할 수 없는 질문입니다.");
    }
    next();
}

const validateQuestionAnswerMatch = async (req, res, next) => {
    const { questionId, answerId } = req.params;

    const answer = await answerService.getAnswerById(answerId);

    if (!answer) {
        return setError(res, 404, "답변을 찾을 수 없습니다.");
    }
    if (answer.questionId !== Number(questionId)) {
        return setError(res, 403, "질문의 답변이 아닙니다.");
    }
    next();
}

module.exports = {
    validateRegister, validateLogin, validateAnswerOwner,
    validateQuestion, validateQuestionOwner, validateQuestionAnswerMatch
};
