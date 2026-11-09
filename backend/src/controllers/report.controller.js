const REPORT_TYPE = require("../constants/reportType");
const reportService = require("../services/report.service.js");

const createReport = async (req, res) => {
    const userId = req.user.id;
    const { targetType, targetId } = req.body;

    const report = await reportService.createReport(userId, targetType, targetId);

    res.status(201).json({ message: "신고 생성 성공", data: report });
}

module.exports = {
    createReport
};