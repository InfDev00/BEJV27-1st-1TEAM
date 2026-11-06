const userRepo = require("../repositories/user.repository");
const User = require("../model/user.model");
const USER_STATE = require("../constants/userState");
const USER_ROLE = require("../constants/userRole");

exports.getUsers = async () => {
    const rows = await userRepo.findAll();
    return rows.map(row => new User(row));
}

exports.findById = async (id) => {
    const user = await userRepo.findById(id);
    return user ? new User(user) : null;
}

exports.updateUserState = async (id, state) => {
    const user = await userRepo.findById(id);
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
    return await userRepo.update(id, { state: state });
}

exports.updateUserExp = async (id, amount) => {
    await userRepo.addValue(id, { exp: amount });
}

exports.updateUserMoney = async (id, amount) => {
    await userRepo.addValue(id, { money: amount });
}