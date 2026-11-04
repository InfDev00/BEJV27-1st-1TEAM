require("dotenv").config();

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../repositories/user.repository");

exports.register = async (email, password, nickname) => {
    const [user1, user2] = await Promise.all([
        User.findByEmail(email), User.findByNickname(nickname)]);

    if (user1 || user2) {
        const error = new Error("이미 존재하는 사용자입니다.");
        error.status = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
        email: email,
        password: hashedPassword,
        nickname: nickname,
        role: "USER"
    });

    return user;
}

exports.login = async (email, password) => {
    const user = await User.findByEmail(email);
    if (!user) {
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