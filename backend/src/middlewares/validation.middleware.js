function setInvalidInput(res, msg) {
    return res.status(400).json({ message: msg });
}

const isBlank = (v) => !v || v.trim() === "";

const regexNickname = /^[가-힣a-zA-Z0-9]{2,30}$/;
const regexPassword = /^[\x21-\x7E]{8,20}$/;

const validateRegister = (req, res, next) => {
    const { email, nickname, password } = req.body ?? {};

    if (isBlank(email)) {
        return setInvalidInput(res, "이메일을 입력해 주세요");
    }
    if (isBlank(nickname)) {
        return setInvalidInput(res, "이름을 입력해 주세요");
    }
    if (!regexNickname.test(nickname)) {
        return setInvalidInput(res, "이름은 한글,영문,숫자로 2글자 이상 입력해 주세요");
    }
    if (isBlank(password)) {
        return setInvalidInput(res, "비밀번호를 입력해 주세요");
    }
    if (!regexPassword.test(password)) {
        return setInvalidInput(res, "비밀번호는 영문, 숫자, 특수문자로 8~20자 입력해 주세요");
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

const validateQuestion = (req, res, next) => {
    const { title, content} = req.body ?? {};  
    
    if (isBlank(title)) {
        return setInvalidInput(res, "질문 제목을 입력해 주세요");
    }

    if (title.trim().length < 2) {
        return setInvalidInput(res, "질문 제목은 2글자 이상 입력해 주세요");
    }

    if (isBlank(content)) {
        return setInvalidInput(res, "질문 내용을 입력해 주세요");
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

module.exports = { 
    validateRegister, 
    validateLogin,
    validateQuestion
};