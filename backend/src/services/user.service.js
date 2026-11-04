const User = require("../repositories/user.repository");

exports.getUsers = async () => {
    return await User.findAll();
}

exports.createUser = async (user) => {
    return await User.create(user);
}