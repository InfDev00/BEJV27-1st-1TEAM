const pool = require("../config/db");
const Report = require("../model/report.model");
const Answer = require("../model/answer.model");
const Question = require("../model/question.model");
const User = require("../model/user.model");
const reportRepo = require("../repositories/report.repository");
const questionRepo = require("../repositories/question.repository");
const answerRepo = require("../repositories/answer.repository");
const mvpHistoryRepo = require("../repositories/mvpHistory.repository");
const userRepo = require("../repositories/user.repository");
const USER_STATE = require("../constants/userState");
const USER_ROLE = require("../constants/userRole");
const { toPage, setError } = require("../utils/util");

// mvp 이력 반환
exports.setMVPQuestion = async (id) => {
    return await pool.withTransaction(async (conn) => {
        const question = await questionRepo.findById(id, conn);
        if (!question) throw setError(404, "존재하지 않는 질문입니다.");

        // 이력은 create 하기 전에 조회해야 함
        const prevHistory = await mvpHistoryRepo.findByQuestionId(id, conn);

        await questionRepo.updateMVP(id, conn);
        const history = await mvpHistoryRepo.create(id, conn);

        // 이전에 MVP 이력이 없을 때만 보상
        if (!prevHistory) {
            await userRepo.addValue(question.userId, { money: 10 }, conn);
        }
        return history;
    });
}

exports.getReports = async (page, size) => {
    const result = await reportRepo.findAllWithUsers(page, size);
    return toPage(result, page, size, Report);
}

exports.getUnsolvedReportCount = async () => {
    const count = await reportRepo.countUnsolved();
    return { count };
}

exports.solveReport = async (id) => {
    const report = await reportRepo.updateSolved(id);
    if (!report) throw setError(404, "존재하지 않는 신고입니다.");
    return new Report(report);
}

exports.updateUserState = async (id, state) => {
    const user = await userRepo.findById(id);
    if (!user) {
        const error = new Error("존재하지 않는 유저입니다.");
        error.status = 404;
        throw error;
    }
    if (user.role === USER_ROLE.ADMIN) {
        const error = new Error("관리자 유저입니다.");
        error.status = 400;
        throw error;
    }
    if (user.state === USER_STATE.WITHDRAWN) {
        const error = new Error("탈퇴한 유저입니다.");
        error.status = 400;
        throw error;
    }
    const updated = await userRepo.update(id, { state: state });
    return new User(updated);
}

async function assertUserExists(userId) {
    if (!(await userRepo.findById(userId))) throw setError(404, "존재하지 않는 유저입니다.");
}

exports.getUserByUserId = async (userId) => {
    const result = await userRepo.findById(userId);
    return new User(result);
}

exports.getAnswersByUserId = async (page, size, userId) => {
    await assertUserExists(userId);
    const result = await answerRepo.findAllByUserId(page, size, userId);
    return toPage(result, page, size, Answer);
}

exports.getQuestionsByUserId = async (page, size, userId) => {
    await assertUserExists(userId);
    const result = await questionRepo.findAllByUserId(page, size, userId);
    return toPage(result, page, size, Question);
}
