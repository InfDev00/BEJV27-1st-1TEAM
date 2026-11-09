const reportRepository = require("../repositories/report.repository");
const questionRepository = require("../repositories/question.repository");
const answerRepository = require("../repositories/answer.repository");
const Report = require("../model/report.model");
const REPORT_TYPE = require("../constants/reportType");

exports.createReport = async (userId, targetType, targetId) => {
    if (targetType === REPORT_TYPE.QUESTION) {
        // 질문 조회 
        const isExistedQuestion = await questionRepository.findById(targetId); // => 질문 객체 반환
        // 존재해야 다음 작업을 진행하는데 ... 
        if (isExistedQuestion === null) {
            const notExistedQustionError = new Error("존재하지 않는 질문입니다.");
            notExistedQustionError.status = 404;
            throw notExistedQustionError;
        }
    } else {
        // 답글 조회 
        const isExistedAnswer = await answerRepository.findById(targetId); // => 답변 객체 반환
        // 존재해야 다음 작업을 진행하는데 ... 
        if (isExistedAnswer === null) {
            const notExistedAnswerError = new Error("존재하지 않는 답변입니다.");
            notExistedAnswerError.status = 404;
            throw notExistedAnswerError;
        }

    }

    const result = await reportRepository.createReport(userId, targetType, targetId);

    const json = await reportRepository.findById(result.insertId);
    return new Report(json);
} 