const answerService = require("../services/answer.service");
const questionService = require("../services/question.service");
const userService = require("../services/user.service");
const USER_ROLE = require("../constants/userRole");
const REPORT_TYPE = require("../constants/reportType");

function setError(res, code, msg) {
    return res.status(code).json({ message: msg });
}

const isBlank = (v) => !v || v.trim() === "";
const isValidEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isValidPassword = (v) => typeof v === "string" && /^[\x21-\x7E]{8,20}$/.test(v);
const isValidNickname = (v) => typeof v === "string" && /^[가-힣a-zA-Z0-9]{2,30}$/.test(v);

// const regexNickname = /^[가-힣a-zA-Z0-9]{2,30}$/;
// const regexPassword = /^[\x21-\x7E]{8,20}$/;

const validateRegister = (req, res, next) => {
    const { email, nickname, password } = req.body ?? {};

    if (!isValidEmail(email)) {
        return setError(res, 400, "올바른 이메일 형식을 입력해 주세요");
    }
    if (!isValidNickname(nickname)) {
        return setError(res, 400, "이름은 한글,영문,숫자로 2글자 이상 입력해 주세요");
    }
    if (!isValidPassword(password)) {
        return setError(res, 400, "비밀번호는 영문, 숫자, 특수문자로 8~20자 입력해 주세요");
    }
    next();
}

const validateLogin = (req, res, next) => {
    const { email, password } = req.body ?? {};

    if (isBlank(email)) {
        return setError(res, 400, "이메일을 입력해 주세요");
    }
    if (!isValidEmail(email)) {
        return setError(res, 400, "올바른 이메일 형식을 입력해 주세요");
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
    const questionId = req.params.questionId ?? req.params.id;
    const userId = req.user.id;

    const question = await questionService.getQuestionById(questionId);

    if (question?.userId !== userId) {
        return setError(res, 403, "본인 질문이 아닙니다.");
    }
    next();
}

// const validateQuestion = async (req, res, next) => {
//     const { questionId } = req.params;

//     const question = await questionService.getQuestionById(questionId);

//     if (question.isBlocked || question.isDrafted) {
//         return setError(res, 403, "접근할 수 없는 질문입니다.");
//     }
//     next();
// }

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

const validateQuestion = (req, res, next) => {
    const { title, content } = req.body ?? {};

    if (isBlank(title)) {
        return setError(res, 400, "질문 제목을 입력해 주세요");
    }

    if (title.trim().length < 2) {
        return setError(res, 400, "질문 제목은 2글자 이상 입력해 주세요");
    }

    if (isBlank(content)) {
        return setError(res, 400, "질문 내용을 입력해 주세요");
    }

    next();
}

const validateAdmin = (req, res, next) => {
    if (req.user.role != USER_ROLE.ADMIN) return setError(res, 403, "관리자 권한입니다.");
    next();
}

const valdiateParams = (req, res, next) => {
    for (const [key, value] of Object.entries(req.params)) {
        if (!/^[1-9]\d*$/.test(value)) return setError(res, 400, `잘못된 ${key} 입니다.`);
    }
    next();
}

const validateUserExists = async (req, res, next) => {
    const user = await userService.findById(req.params.userId);
    if (!user) return setError(res, 404, "존재하지 않는 유저입니다.");
    next();
}

// const validateUpdateQuestion = (req, res, next) => {
//     const { title, content} = req.body ?? {};

//     if (title !== undefined && isBlank(title)) {
//         return setInvalidInput(res, "질문 제목을 입력해 주세요");
//     }

//     if (title !== undefined && title.trim().length < 2) {
//         return setInvalidInput(res, "질문 제목은 2글자 이상 입력해 주세요");
//     }

//     if (content !== undefined && isBlank(content)) {
//         return setInvalidInput(res, "질문 내용을 입력해 주세요");
//     }

//     next();
// }

const validateCreateReport = (req, res, next) => {
    const { targetType, targetId } = req.body ?? {};

    if (isBlank(targetType)) {
        return setError(res, 400, "신고 유형을 입력해 주세요");
    }

    if (!Object.values(REPORT_TYPE).includes(targetType)) {
        return setError(res, 400, "옳바른 신고 유형을 선택해주세요");
    }

    if (targetId <= 0) {
        return setError(res, 400, "옳바른 신고 대상 ID를 입력해 주세요");
    }

    next();

}

module.exports = {
    validateRegister,
    validateLogin,
    validateQuestion,
    validateAnswerOwner,
    validateQuestionOwner,
    validateQuestionAnswerMatch,
    validateAdmin,
    valdiateParams,
    validateUserExists,
    validateCreateReport
};