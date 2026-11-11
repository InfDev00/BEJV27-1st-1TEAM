const userService = require("../services/user.service");
const { getPaging, setMsg } = require("../utils/util");

const getUsers = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getUsers(page, size);
    setMsg(res, "회원 목록 조회 성공", data, pagination);
}

const getUserByAuth = async (req, res) => {
    const data = await userService.findById(req.user.id);
    setMsg(res, "본인 정보 조회 성공", data);
}

const getMyQuestions = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getMyQuestions(page, size, req.user.id);
    setMsg(res, "내 질문 조회 성공", data, pagination);
}

const getMyAnswers = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getMyAnswers(page, size, req.user.id);
    setMsg(res, "내 답변 조회 성공", data, pagination);
}

const getHeartQuestions = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getHeartQuestions(page, size, req.user.id);
    setMsg(res, "좋아요 질문 조회 성공", data, pagination);
}

const getIsAcceptedAnswers = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.getIsAcceptedAnswers(page, size, req.user.id);
    setMsg(res, "채택된 답변 조회 성공", data, pagination);
}

const updateMyInfo = async (req, res) => {
    const userId = req.user.id;
    const { email, nickname, password } = req.body;
    const results = await userService.updateMyInfo(userId, email, nickname, password);
    setMsg(res, "내 정보 수정 성공", results);
}

const getReportsByAuth = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await userService.findAllReportsByUserId(page, size, req.user.id);
    setMsg(res, "본인 신고글 조회 성공", data, pagination);
}

const getMyItems = async (req, res) => {
    const userId = req.user.id;
    const results = await userService.getMyItems(userId);
    setMsg(res, "내 아이템 조회 성공", results);
}

const placeMyItems = async (req, res) => {
    const userId = req.user.id;
    const itemId = req.params.id;
    const results = await userService.placeMyItems(userId, itemId);
    setMsg(res, "아이템 배치 성공", results);
}

const checkEmail = async (req, res) => {
    const result = await userService.checkEmail(req.query.email);
    setMsg(res, "사용 가능한 이메일입니다.", result);
}

const checkNickname = async (req, res) => {
    const result = await userService.checkNickname(req.query.nickname);
    setMsg(res, "사용 가능한 닉네임입니다.", result);
}

module.exports = {
    checkEmail,
    checkNickname,
    getUsers,
    getUserByAuth,
    getMyQuestions,
    getMyAnswers,
    getHeartQuestions,
    getIsAcceptedAnswers,
    updateMyInfo,
    getReportsByAuth,
    getMyItems,
    placeMyItems
};
