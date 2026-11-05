function setInvalidInput(res, msg) {
    return res.status(400).json({ error: msg });
}

const isBlank = (v) => !v || v.trim() === "";

const validateRegister = (req, res, next) => {
    const { email, nickname, password } = req.body ?? {};

    if (isBlank(email)) {
        return setInvalidInput(res, "이메일을 입력해 주세요");
    }
    if (isBlank(nickname)) {
        return setInvalidInput(res, "이름을 입력해 주세요");
    }
    if (nickname.trim().length < 2) {
        return setInvalidInput(res, "이름은 2글자 이상 입력해 주세요");
    }
    if (isBlank(password)) {
        return setInvalidInput(res, "비밀번호를 입력해 주세요");
    }
    if (password.length < 2) {
        return setInvalidInput(res, "비밀번호는 2글자 이상 입력해 주세요");
    }
    next();
}

const validateLogin = (req, res, next) => {
    const { email, password } = req.body ?? {};

    if (isBlank(email)) {
        return setInvalidInput(res, "이메일을 입력해 주세요");
    }
    if (isBlank(password)) {
        return setInvalidInput(res, "비밀번호를 입력해 주세요");
    }
    next();
}

module.exports = { validateRegister, validateLogin };
