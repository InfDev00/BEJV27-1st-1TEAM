const userService = require("../services/user.service");
const { getPaging } = require("../utils/util");

const getUsers = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getUsers(page, size);
    res.status(200).json({ message: "회원 목록 조회 성공", data, pagination });
}

const getMyQuestions = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getMyQuestions(page, size, req.user.id);
    res.status(200).json({ message: "내 질문 조회 성공", data, pagination });
}

const getMyAnswers = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getMyAnswers(page, size, req.user.id);
    res.status(200).json({ message: "내 답변 조회 성공", data, pagination });
}

const getHeartQuestions = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getHeartQuestions(page, size, req.user.id);
    res.status(200).json({ message: "좋아요 질문 조회 성공", data, pagination });
}

const getIsAcceptedAnswers = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getIsAcceptedAnswers(page, size, req.user.id);
    res.status(200).json({ message: "채택된 답변 조회 성공", data, pagination });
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