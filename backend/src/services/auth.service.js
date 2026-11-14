const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userRepo = require("../repositories/user.repository");
const User = require("../model/user.model");
const USER_STATE = require("../constants/userState.js");

function ConflictError(msg) {
    const error = new Error(msg);
    error.status = 409;
    return error;
}

exports.register = async (email, password, nickname) => {
    const [byEmail, byNickname] = await Promise.all([
        userRepo.findByEmail(email),
        userRepo.findByNickname(nickname),
    ]);

    // 이메일이 존재하고 해당 이메일이 탈퇴 상태가 아닌 경우
    if (byEmail && byEmail.state !== USER_STATE.WITHDRAWN) {
        throw ConflictError("이미 존재하는 사용자입니다");
    }

    // 닉네임이 존재하고 해당 닉네임의 이메일이 존재하지 않거나 탈퇴 계정과 동일한 계정이 아닌 경우
    if (byNickname && byNickname.id !== byEmail?.id) {
        throw ConflictError("이미 존재하는 사용자입니다.");
    }

    const hashedPassword = await bcrypt.hash(password.toLowerCase(), 10);

    if (byEmail) {
        const user = await userRepo.update(byEmail.id, {
            password: hashedPassword,
            nickname: nickname,
            state: USER_STATE.ACTIVE,
            role: "USER",
        });

        if (!user) {
            throw ConflictError("이미 존재하는 사용자입니다.");
        }

        return new User(user);
    }

    const user = await userRepo.create({
        email: email,
        password: hashedPassword,
        nickname: nickname,
        role: "USER",
    });

    return new User(user);
};

exports.login = async (email, password) => {
    const user = await userRepo.findByEmail(email);

    if (!user) {
        const error = new Error("이메일 또는 비밀번호가 올바르지 않습니다.");
        error.status = 401;
        throw error;
    }

    const isPwMatched = await bcrypt.compare(password.toLowerCase(), user.password);

    if (!isPwMatched) {
        const error = new Error("이메일 또는 비밀번호가 올바르지 않습니다.");
        error.status = 401;
        throw error;
    }

    if (user.state === USER_STATE.WITHDRAWN) {
        const error = new Error("탈퇴한 사용자입니다.");
        error.status = 403;
        throw error;
    }

    if (user.state === USER_STATE.BLOCKED) {
        const error = new Error("이용이 제한된 계정입니다.");
        error.status = 403;
        throw error;
    }

    const imgUrl = await userRepo.findProfileImgUrl(user.id);

    const token = jwt.sign(
        {
            id: user.id,
            role: user.role,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
        },
    );

    return { token, user: new User({ ...user, imgUrl }) };

};

exports.unregister = async (id) => {
    const user = await userRepo.findById(id);

    if (!user || user.state !== USER_STATE.ACTIVE)
        throw ConflictError("활성화 되지 않은 사용자입니다.");
    const updated = await userRepo.update(id, { state: USER_STATE.WITHDRAWN });
    return new User(updated);
};
