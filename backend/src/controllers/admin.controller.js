const adminService = require("../services/admin.service");
const questionService = require("../services/question.service");

function setMsg(res, msg, data) {
    res.json({ "message": msg, "data": data });
}

const setMVP = async (req, res) => {
    const { questionId } = req.params;

    const affectedRows = await questionService.setMVPQuestion(questionId);

    setMsg(res, "MVP 선정 성공", affectedRows);
}

const getReports = async (req, res) => {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const size = Math.min(Math.max(parseInt(req.query.size) || 10, 1), 100);

    const result = await adminService.getReports(page, size);

    setMsg(res, "신고 목록 조회 성공", result);
}

const solveReport = async (req, res) => {
    const { reportId } = req.params;

    const affectedRows = await adminService.solveReport(reportId);

    setMsg(res, "신고 처리 성공", affectedRows);
}

module.exports = { setMVP, getReports, solveReport };