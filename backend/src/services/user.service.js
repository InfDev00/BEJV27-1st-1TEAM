const userRepo = require("../repositories/user.repository");
const User = require("../model/user.model");
const USER_STATE = require("../constants/userState");

exports.getUsers = async () => {
    const rows = await userRepo.findAll();
    return rows.map(row => new User(row));
}

exports.findById = async (id) => {
    const user = await userRepo.findById(id);
    return user ? new User(user) : null;
}

exports.blockUser = async (id) => {
    const affectedRows = await userRepo.update(id, { state: USER_STATE.BLOCKED });
    if (affectedRows === 0) {
        const error = new Error("존재하지 않는 유저입니다.");
        error.status = 404;
        throw error;
    }
    return affectedRows;
}

exports.updateUserExp = async (id, amount) => {
    await userRepo.addValue(id, { exp: amount });
}

exports.updateUserMoney = async (id, amount) => {
    await userRepo.addValue(id, { money: amount });
}