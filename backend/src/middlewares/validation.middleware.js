// 입력 형식 검증만 담당 (DB 조회 없음). 존재·소유권 검사는 service 에서.
const REPORT_TYPE = require("../constants/reportType");

function setError(res, code, msg) {
    return res.status(code).json({ message: msg });
}

const toStr = (v) => (typeof v === "string" || typeof v === "number") ? String(v) : null;
const isBlank = (v) => v === null || v.trim() === "";
const isPositiveInt = (v) => /^[1-9]\d*$/.test(toStr(v) ?? "");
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
    const email = toStr(req.body?.email);
    const password = toStr(req.body?.password);

    if (isBlank(email)) {
        return setError(res, 400, "이메일을 입력해 주세요");
    }
    if (!isValidEmail(email)) {
        return setError(res, 400, "올바른 이메일 형식을 입력해 주세요");
    }
    if (isBlank(password)) {
        return setError(res, 400, "비밀번호를 입력해 주세요");
    }

    req.body.email = email;       // 이후 계층에는 문자열만 전달
    req.body.password = password;
    next();
}

const validateQuestion = (req, res, next) => {
    const title = toStr(req.body?.title);
    const content = toStr(req.body?.content);

    if (isBlank(title)) {
        return setError(res, 400, "질문 제목을 입력해 주세요");
    }

    if (title.trim().length < 2) {
        return setError(res, 400, "질문 제목은 2글자 이상 입력해 주세요");
    }

    if (isBlank(content)) {
        return setError(res, 400, "질문 내용을 입력해 주세요");
    }

    req.body.title = title;       // 이후 계층에는 문자열만 전달
    req.body.content = content;
    next();
}

const validateAnswer = (req, res, next) => {
    const content = toStr(req.body?.content);

    if (isBlank(content)) {
        return setError(res, 400, "답변 내용을 입력해 주세요");
    }

    req.body.content = content;   // 이후 계층에는 문자열만 전달
    next();
}

const validateParams = (req, res, next) => {
    for (const [key, value] of Object.entries(req.params)) {
        if (!isPositiveInt(value)) return setError(res, 400, `잘못된 ${key} 입니다.`);
    }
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
    const targetType = toStr(req.body?.targetType);
    const targetId = req.body?.targetId;

    if (isBlank(targetType)) {
        return setError(res, 400, "신고 유형을 입력해 주세요");
    }

    if (!Object.values(REPORT_TYPE).includes(targetType)) {
        return setError(res, 400, "옳바른 신고 유형을 선택해주세요");
    }

    if (!isPositiveInt(targetId)) {
        return setError(res, 400, "옳바른 신고 대상 ID를 입력해 주세요");
    }

    req.body.targetType = targetType;
    req.body.targetId = Number(targetId);   // 이후 계층에는 숫자로 전달
    next();

}

module.exports = {
    validateRegister,
    validateLogin,
    validateQuestion,
    validateAnswer,
    valdiateParams: validateParams,
    validateCreateReport
};