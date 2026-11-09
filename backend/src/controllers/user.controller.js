const userService = require("../services/user.service");

const getUsers = async (req, res) => {
    const users = await userService.getUsers();
    res.status(200).json(users);
}

const getMyQuestions = async (req, res) => {
    const userId = req.user.id;
    const results = await userService.getMyQuestions(userId);
    res.status(200).json({ message: "내 질문 조회 성공", data: results })
}

const getMyAnswers = async (req, res) => {
    const userId = req.user.id;
    const results = await userService.getMyAnswers(userId);
    res.status(200).json({ message: "내 답변 조회 성공", data: results })
}

const getHeartQuestions = async (req, res) => {
    const userId = req.user.id;
    const results = await userService.getHeartQuestions(userId);
    res.status(200).json({ message: "좋아요 질문 조회 성공", data: results })
}

const getIsAcceptedAnswers = async (req, res) => {
    const userId = req.user.id;
    const results = await userService.getIsAcceptedAnswers(userId);
    res.status(200).json({ message: "채택된 답변 조회 성공", data: results })
}

const updateMyInfo = async (req, res) => {
    const userId = req.user.id;
    const { email, nickname, password } = req.body;
    const results = await userService.updateMyInfo(userId, email, nickname, password);
    res.status(200).json({ message: "내 정보 수정 성공", data: results });
}

const getMyItems = async (req, res) => {
    const userId = req.user.id;
    const results = await userService.getMyItems(userId);
    res.status(200).json({ message: "내 아이템 조회 성공", data: results })
}

const placeMyItems = async (req, res) => {
    const userId = req.user.id;
    const itemId = req.params.id;
    const results = await userService.placeMyItems(userId, itemId);
    res.status(200).json({ message: "아이템 배치 성공", data: results })
}

module.exports = {
    getUsers,
    getMyQuestions,
    getMyAnswers,
    getHeartQuestions,
    getIsAcceptedAnswers,
    updateMyInfo,
    getMyItems,
    placeMyItems
};