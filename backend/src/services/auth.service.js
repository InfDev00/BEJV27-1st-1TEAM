const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../repositories/user.repository");

function ConflictError(msg) {
    const error = new Error(msg);
    error.status = 409;
    return error;
}

exports.register = async (email, password, nickname) => {
    const [byEmail, byNickname] = await Promise.all([
        User.findByEmail(email), User.findByNickname(nickname)]);

    // 이메일이 존재하고 해당 이메일이 탈퇴 상태가 아닌 경우
    if (byEmail && byEmail.state !== "WITHDRAWN") {
        throw ConflictError("이미 존재하는 사용자입니다");
    }
    // 닉네임이 존재하고 해당 닉네임의 이메일이 존재하지 않거나 탈퇴 계정과 동일한 계정이 아닌 경우
    if (byNickname && byNickname.id !== byEmail?.id) {
        throw ConflictError("이미 존재하는 사용자입니다.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    if (byEmail) {
        const result = await User.update(byEmail.id, {
            password: hashedPassword,
            nickname: nickname,
            state: "ACTIVE",
            role: "USER"
        });
        if (result !== 1) {
            throw ConflictError("이미 존재하는 사용자입니다.");
        }
        return { id: byEmail.id };
    }

    const result = await User.create({
        email: email,
        password: hashedPassword,
        nickname: nickname,
        role: "USER"
    });

    return { id: result.insertId };
}

exports.login = async (email, password) => {
    const user = await User.findByEmail(email);
    if (!user || user.state !== "ACTIVE") {
        const error = new Error("존재하지 않는 사용자입니다.");
        error.status = 401;
        throw error;
    }

    const isPwMatched = await bcrypt.compare(password, user.password);
    if (!isPwMatched) {
        const error = new Error("존재하지 않는 사용자입니다.");
        error.status = 401;
        throw error;
    }

    const token = jwt.sign({
        id: user.id,
        role: user.role
    },
        process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    });

    return {
        token, user: {
            id: user.id,
            nickname: user.nickname,
            role: user.role,
            exp: user.exp,
            money: user.money,
            state: user.state,
            draftId: user.draftQuestionId
        }
    }
}

exports.unregister = async (id) => {
    const user = await User.findById(id);

    if (!user || user.state !== "ACTIVE") throw ConflictError("활성화 되지 않은 사용자입니다.");
    await User.update(id, { state: "WITHDRAWN" });
}