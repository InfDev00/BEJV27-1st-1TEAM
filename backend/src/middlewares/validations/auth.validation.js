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

// 중복확인: GET /users/check-email?email=
const validateEmailQuery = (req, res, next) => {
    if (!isValidEmail(req.query.email)) {
        return sendError(res, 400, "올바른 이메일 형식을 입력해 주세요");
    }
    next();
}

// 중복확인: GET /users/check-nickname?nickname=
const validateNicknameQuery = (req, res, next) => {
    if (!isValidNickname(req.query.nickname)) {
        return sendError(res, 400, "이름은 한글,영문,숫자로 2글자 이상 입력해 주세요");
    }
    next();
}

module.exports = { validateRegister, validateLogin, validateEmailQuery, validateNicknameQuery };
