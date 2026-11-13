const adminService = require("../services/admin.service");
const USER_STATE = require("../constants/userState");
const { setMsg, getPaging } = require("../utils/util");

const toggleMVP = async (req, res) => {
    const { questionId } = req.params;

    const question = await adminService.toggleMVPQuestion(questionId);

    setMsg(res, question.isMVP ? "MVP 선정 성공" : "MVP 해제 성공", question);
}

const getReports = async (req, res) => {
    const { page, size } = getPaging(req.query);
    // solved: 없음 → null(전체), "0" → 0(미해결), 그 외 모든 값 → 1(해결)
    const { solved } = req.query;
    const flag = solved === undefined ? null : solved === "0" ? 0 : 1;

    const { data, pagination } = await adminService.getReports(page, size, flag);
    setMsg(res, "신고 목록 조회 성공", data, pagination);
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

const getAllUser = async (req, res) => {
    const paging = getPaging(req.query);

    const { keyword, state } = req.query;
    const options = {
        keyword: typeof keyword === "string" ? keyword.trim() : "",
        state: Object.values(USER_STATE).includes(state) ? state : null
    };

    const { data, pagination } = await adminService.getAllUser(paging, options);

    setMsg(res, "전체 회원 목록 조회 성공", data, pagination);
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
    toggleMVP, getReports, solveReport, blockUser, unblockUser,
    getAllUser, getUser, getUserAnswers, getUserQuestions
};
