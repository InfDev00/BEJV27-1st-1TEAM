const userService = require("../services/user.service");
const USER_STATE = require("../constants/userState");

const getUsers = async (req, res) => {
    const users = await userService.getUsers();
    res.json(users);
}

const blockUser = async (req, res) => {
    const { userId } = req.params;

    const affectedRows = await userService.updateUserState(userId, USER_STATE.BLOCKED);

    res.json({ message: "유저 차단 성공", data: affectedRows });
}

const unblockUser = async (req, res) => {
    const { userId } = req.params;

    const affectedRows = await userService.updateUserState(userId, USER_STATE.ACTIVE);

    res.json({ message: "유저 차단 해제 성공", data: affectedRows });
}

module.exports = { getUsers, blockUser, unblockUser };