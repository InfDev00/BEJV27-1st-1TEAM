const userService = require("../services/user.service");

const getUsers = async (req, res) => {
    const users = await userService.getUsers();
    res.json(users);
}

const blockUser = async (req, res) => {
    const { userId } = req.params;

    const affectedRows = await userService.blockUser(userId);

    res.json({ message: "유저 차단 성공", data: affectedRows });
}

module.exports = { getUsers, blockUser };