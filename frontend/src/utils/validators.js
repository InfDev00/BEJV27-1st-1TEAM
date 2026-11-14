import { EMAIL_RULE, PASSWORD_RULE, NICKNAME_RULE } from '../constants'

// 맞으면 '' , 틀리면 화면에 보여줄 메시지

export function validateEmail(email) {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() === "") {
        const message = "이메일을 입력해주세요"
        return message
    }
    if (email.length > EMAIL_RULE.max) {
        const message = `이메일은 ${EMAIL_RULE.max}자를 초과할 수 없습니다.`
        return message
    }
    if (!regexEmail.test(email)) {
        const message = "잘못된 이메일입니다. 이메일 형식을 확인하세요"
        return message
    }
    return ''
}

export function validatePassword(password) {
    const regexPassword = /^[\x21-\x7E]+$/;

    if (password.trim() === "") {
        const message = "비밀번호를 입력해주세요"
        return message
    }
    if (password.length > PASSWORD_RULE.max || password.length < PASSWORD_RULE.min) {
        const message = `비밀번호는 ${PASSWORD_RULE.min} ~ ${PASSWORD_RULE.max}자 내로 입력해주세요`
        return message
    }
    if (!regexPassword.test(password)) {
        const message = "잘못된 비밀번호입니다. 비밀번호 형식을 확인하세요"
        return message
    }
    return ''
}

export function validateNickname(nickname) {
    const regexNickname = /^[가-힣A-Za-z0-9]+$/;

    if (nickname.trim() === "") {
        const message = "닉네임을 입력해주세요"
        return message
    }
    if (nickname.length > NICKNAME_RULE.max || nickname.length < NICKNAME_RULE.min) {
        const message = `닉네임은 ${NICKNAME_RULE.min} ~ ${NICKNAME_RULE.max}자 내로 입력해주세요`
        return message
    }
    if (!regexNickname.test(nickname)) {
        const message = "잘못된 닉네임입니다. 닉네임 형식을 확인하세요"
        return message
    }
    return ''
}