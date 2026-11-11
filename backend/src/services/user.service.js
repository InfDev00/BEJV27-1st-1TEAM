const bcrypt = require("bcrypt");
const pool = require("../config/db");
const userRepository = require("../repositories/user.repository");
const User = require("../model/user.model");
const Question = require("../model/question.model");
const Answer = require("../model/answer.model");
const Item = require("../model/item.model");
const answerRepository = require("../repositories/answer.repository");
const { setError, toPage } = require("../utils/util");
const reportRepository = require("../repositories/report.repository");
const Report = require("../model/report.model");
const USER_STATE = require("../constants/userState");

exports.getUsers = async (page, size) => {
    const result = await userRepository.findAll(page, size);
    return toPage(result, page, size, User);
}

exports.findById = async (id) => {
    const user = await userRepository.findById(id);
    return user ? new User(user) : null;
}

exports.findByEmail = async (email) => {
    const user = await userRepository.findByEmail(email);
    return user ? new User(user) : null;
}

exports.findByNickname = async (nickname) => {
    const user = await userRepository.findByNickname(nickname);
    return user ? new User(user) : null;
}

exports.getMyQuestions = async (page, size, userId) => {
    const result = await userRepository.findMyQuestions(page, size, userId);
    return toPage(result, page, size, Question);
};

exports.getMyAnswers = async (page, size, userId) => {
    const result = await answerRepository.findAllByUserId(page, size, userId);
    return toPage(result, page, size, Answer);
}

exports.getHeartQuestions = async (page, size, userId) => {
    const result = await userRepository.findMyHeartQuestions(page, size, userId);
    return toPage(result, page, size, Question);
}

exports.getIsAcceptedAnswers = async (page, size, userId) => {
    const result = await userRepository.findMyIsAcceptedAnswers(page, size, userId);
    return toPage(result, page, size, Answer);
}

exports.updateMyInfo = async (userId, email, nickname, password) => {
    const currentUser = await userRepository.findById(userId);
    if (!currentUser) throw setError(404, "존재하지 않는 사용자입니다.");

    const nextEmail = email ?? currentUser.email;
    const nextNickname = nickname ?? currentUser.nickname;

    // 다른 계정(탈퇴 계정 포함 — UNIQUE 는 상태와 무관)이 쓰는 값이면 409
    if (email !== undefined && email !== currentUser.email) {
        const byEmail = await userRepository.findByEmail(email);
        if (byEmail && byEmail.id !== userId) throw setError(409, "이미 사용 중인 이메일입니다.");
    }
    if (nickname !== undefined && nickname !== currentUser.nickname) {
        const byNickname = await userRepository.findByNickname(nickname);
        if (byNickname && byNickname.id !== userId) throw setError(409, "이미 사용 중인 닉네임입니다.");
    }

    const nextPassword = password === undefined
        ? currentUser.password
        : await bcrypt.hash(password.toLowerCase(), 10);
    const updatedUser = await userRepository.updateMyInfo(
        userId,
        nextEmail,
        nextNickname,
        nextPassword
    );
    if (!updatedUser) throw setError(404, "존재하지 않는 사용자입니다.");
    return new User(updatedUser);
}

// 중복이면 409. 탈퇴 유저는 제외. 
exports.checkEmail = async (email) => {
    const user = await userRepository.findByEmail(email);
    if (user && user.state !== USER_STATE.WITHDRAWN) throw setError(409, "사용 중인 이메일입니다.");
}

// 중복이면 409. 탈퇴 유저 닉네임을 제외하면 회원 가입에서 막히므로 막아야 함
exports.checkNickname = async (nickname) => {
    const user = await userRepository.findByNickname(nickname);
    if (user) throw setError(409, "사용 중인 닉네임입니다.");
}

exports.findAllReportsByUserId = async (page, size, userId) => {
    const result = await reportRepository.findAllWithUsersByUserId(page, size, userId);
    return toPage(result, page, size, Report);
}

exports.getMyItems = async (userId) => {
    const rows = await userRepository.findMyItems(userId);
    return rows.map(row => new Item(row));
}

exports.placeMyItems = async (userId, itemId) => {
    const placed = await pool.withTransaction((conn) =>
        userRepository.updatePlacedItem(userId, itemId, conn)
    );
    if (!placed) throw setError(404, "아이템이 배치되지 않았습니다.");

    const rows = await userRepository.findMyPlacedItems(userId);
    return rows.map(row => new Item(row));
}
