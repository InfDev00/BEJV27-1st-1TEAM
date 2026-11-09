const adminService = require("../services/admin.service");
const USER_STATE = require("../constants/userState");
const { setMsg, getPaging } = require("../utils/util");

const setMVP = async (req, res) => {
    const { questionId } = req.params;

    const affectedRows = await adminService.setMVPQuestion(questionId);

    setMsg(res, "MVP 선정 성공", affectedRows);
}

const getReports = async (req, res) => {
    const { page, size } = getPaging(req.query);

    const { data, pagination } = await adminService.getReports(page, size);
    setMsg(res, "신고 목록 조회 성공", data, pagination);
}

const getUnsolvedReportCount = async (req, res) => {
    const result = await adminService.getUnsolvedReportCount();
    setMsg(res, "미해결 신고 수 조회 성공", result);
}

const solveReport = async (req, res) => {
    const { reportId } = req.params;

    const affectedRows = await adminService.solveReport(reportId);

    setMsg(res, "신고 처리 성공", affectedRows);
}

const blockUser = async (req, res) => {
    const { userId } = req.params;

    const affectedRows = await adminService.updateUserState(userId, USER_STATE.BLOCKED);

    setMsg(res, "유저 차단 성공", affectedRows);
}

const unblockUser = async (req, res) => {
    const { userId } = req.params;

    const affectedRows = await adminService.updateUserState(userId, USER_STATE.ACTIVE);

    setMsg(res, "유저 차단 해제 성공", affectedRows);
}

const getUser = async (req, res) => {
    const { userId } = req.params;

    const data = await adminService.getUserByUserId(userId);
    setMsg(res, "사용자 조회 성공", data);
}

const getUserAnswers = async (req, res) => {
    const { userId } = req.params;
    const { page, size } = getPaging(req.query);

    const { data, pagination } = await adminService.getAnswersByUserId(page, size, userId);
    setMsg(res, "사용자 답변 전체 조회 성공", data, pagination);
}

const getUserQuestions = async (req, res) => {
    const { userId } = req.params;
    const { page, size } = getPaging(req.query);

    const { data, pagination } = await adminService.getQuestionsByUserId(page, size, userId);
    setMsg(res, "사용자 질문 전체 조회 성공", data, pagination);
}

module.exports = {
    setMVP, getReports, getUnsolvedReportCount, solveReport, blockUser, unblockUser,
    getUser, getUserAnswers, getUserQuestions
};
