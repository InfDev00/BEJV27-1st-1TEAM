const userRepo = require("../repositories/user.repository");
const User = require("../model/user.model");

exports.getUsers = async () => {
    const rows = await userRepo.findAll();
    return rows.map(row => new User(row));
}

exports.findById = async (id) => {
    const user = await userRepo.findById(id);
    return user ? new User(user) : null;
}

exports.updateUserExp = async (id, amount) => {
    await userRepo.addValue(id, { exp: amount });
}

exports.updateUserMoney = async (id, amount) => {
    await userRepo.addValue(id, { money: amount });
}