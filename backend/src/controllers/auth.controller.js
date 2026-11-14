const authService = require("../services/auth.service");

const register = async (req, res) => {
    const { email, password, nickname } = req.body;

    const result = await authService.register(email, password, nickname);

    res.status(201).json({ message: "회원가입 성공", data: result });
}

const login = async (req, res) => {
    const { email, password } = req.body;

    const result = await authService.login(email, password);
    res.json({ message: "로그인 성공", data: result })
}

const unregister = async (req, res) => {
    const id = req.user.id;

    const user = await authService.unregister(id);
    res.json({ message: "회원탈퇴 성공", data: user });
}

module.exports = { register, login, unregister }