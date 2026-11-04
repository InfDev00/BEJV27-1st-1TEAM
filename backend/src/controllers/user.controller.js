const userService = require("../services/user.service");

const getUsers = async (req, res) => {
    const users = await userService.getUsers();
    res.json(users);
}

const createUser = async (req, res) => {
    const { email, password, nickname, role } = req.body;

    const result = await userService.createUser({ email, password, nickname, role });
    res.status(201).json({ message: "사용자 추가 성공", id: result });
}

module.exports = { getUsers, createUser };