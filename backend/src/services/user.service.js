const userRepository = require("../repositories/user.repository");
const User = require("../model/user.model");
const Question = require("../model/question.model");
const Answer = require("../model/answer.model");
const Item = require("../model/item.model");
const USER_STATE = require("../constants/userState");
const USER_ROLE = require("../constants/userRole");

exports.getUsers = async () => {
    const rows = await userRepository.findAll();
    return rows.map(row => new User(row));
}

exports.findById = async (id) => {
    const user = await userRepository.findById(id);
    return user ? new User(user) : null;
}

exports.updateUserState = async (id, state) => {
    const user = await userRepository.findById(id);
    if (!user) {
        const error = new Error("존재하지 않는 유저입니다.");
        error.status = 404;
        throw error;
    }
    if (user.role === USER_ROLE.ADMIN) {
        const error = new Error("관리자 유저입니다.");
        error.status = 400;
        throw error;
    }
    if (user.state === USER_STATE.WITHDRAWN) {
        const error = new Error("탈퇴한 유저입니다.");
        error.status = 400;
        throw error;
    }
    return await userRepository.update(id, { state: state });
}

exports.updateUserExp = async (id, amount) => {
    await userRepository.addValue(id, { exp: amount });
}

exports.updateUserMoney = async (id, amount) => {
    await userRepository.addValue(id, { money: amount });
}

exports.getMyQuestions = async (userId) => {
    const rows = await userRepository.findMyQuestions(userId);
    return rows.map(row => new Question(row));
};

exports.getMyAnswers = async (userId) => {
    const rows = await userRepository.findMyAnswers(userId);
    return rows.map(row => new Answer(row));
}

exports.getHeartQuestions = async (userId) => {
    const rows = await userRepository.findMyHeartQuestions(userId);
    return rows.map(row => new Question(row));
}

exports.getIsAcceptedAnswers = async (userId) => {
    const rows = await userRepository.findMyIsAcceptedAnswers(userId);
    return rows.map(row => new Answer(row));
}

exports.updateMyInfo = async (userId, email, nickname, password) => {
    // 아이디
    // 닉네임 
    // 비밀번호

    const check = await userRepository.updateMyInfo(userId, email, nickname, password);
    if (check === 1) {
        // 에러 송출 => 여러개의 값이 변경되어서
    }
    return userRepository.findById(userId);
}

exports.getMyItems = async (userId) => {
    const rows = await userRepository.findMyItems(userId);
    return rows.map(row => new Item(row));
}

exports.placeMyItems = async (userId, itemId) => {
    await userRepository.updatePlacedItem(userId, itemId);
    const rows = await userRepository.findMyPlacedItems(userId);
    return rows.map(row => new Item(row));
}