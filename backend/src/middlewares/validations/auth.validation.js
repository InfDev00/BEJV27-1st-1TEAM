// 회원가입·로그인 입력 검증 (토큰 인증 authMiddleware 는 middlewares/auth.middleware.js)
const { sendError, toStr, isBlank } = require("../../utils/util");

const isValidEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isValidPassword = (v) => typeof v === "string" && /^[\x21-\x7E]{8,20}$/.test(v);
const isValidNickname = (v) => typeof v === "string" && /^[가-힣a-zA-Z0-9]{2,30}$/.test(v);

// 회원가입 · 내 정보 수정 공용
const validateRegister = (req, res, next) => {
    const { email, nickname, password } = req.body ?? {};

    if (!isValidEmail(email)) {
        return sendError(res, 400, "올바른 이메일 형식을 입력해 주세요");
    }
    if (!isValidNickname(nickname)) {
        return sendError(res, 400, "이름은 한글,영문,숫자로 2글자 이상 입력해 주세요");
    }
    if (!isValidPassword(password)) {
        return sendError(res, 400, "비밀번호는 영문, 숫자, 특수문자로 8~20자 입력해 주세요");
    }
    next();
}

// 내 정보 수정: 전달된 항목만 검증하며, 최소 한 항목은 필요
const validateUpdateUser = (req, res, next) => {
    const { email, nickname, password } = req.body ?? {};

    if (email === undefined && nickname === undefined && password === undefined) {
        return sendError(res, 400, "수정할 정보를 입력해 주세요");
    }
    if (email !== undefined && !isValidEmail(email)) {
        return sendError(res, 400, "올바른 이메일 형식을 입력해 주세요");
    }
    if (nickname !== undefined && !isValidNickname(nickname)) {
        return sendError(res, 400, "이름은 한글,영문,숫자로 2글자 이상 입력해 주세요");
    }
    if (password !== undefined && !isValidPassword(password)) {
        return sendError(res, 400, "비밀번호는 영문, 숫자, 특수문자로 8~20자 입력해 주세요");
    }
    next();
}

const validateLogin = (req, res, next) => {
    const email = toStr(req.body?.email);
    const password = toStr(req.body?.password);

    if (isBlank(email)) {
        return sendError(res, 400, "이메일을 입력해 주세요");
    }
    if (!isValidEmail(email)) {
        return sendError(res, 400, "올바른 이메일 형식을 입력해 주세요");
    }
    if (isBlank(password)) {
        return sendError(res, 400, "비밀번호를 입력해 주세요");
    }

    req.body.email = email;       // 이후 계층에는 문자열만 전달
    req.body.password = password;
    next();
}

// 중복확인: GET /users/check-email?email= (body 의 email 도 허용)
// Express 5 는 body 없는 요청에서 req.body 가 undefined 라 ?. 필요
const validateEmailQuery = (req, res, next) => {
    if (!isValidEmail(req.query.email || req.body?.email)) {
        return sendError(res, 400, "올바른 이메일 형식을 입력해 주세요");
    }
    next();
}

// 중복확인: GET /users/check-nickname?nickname=, 내 정보 수정: PATCH /users/me (body.nickname)
const validateNicknameQuery = (req, res, next) => {
    if (!isValidNickname(req.query.nickname || req.body?.nickname)) {
        return sendError(res, 400, "이름은 한글,영문,숫자로 2글자 이상 입력해 주세요");
    }
    next();
}

module.exports = {
    validateRegister,
    validateUpdateUser,
    validateLogin,
    validateEmailQuery,
    validateNicknameQuery
};
