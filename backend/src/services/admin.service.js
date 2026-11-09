const pool = require("../config/db");
const Report = require("../model/report.model");
const Answer = require("../model/answer.model");
const Question = require("../model/question.model");
const reportRepo = require("../repositories/report.repository");
const questionRepo = require("../repositories/question.repository");
const answerRepo = require("../repositories/answer.repository");
const mvpHistoryRepo = require("../repositories/mvpHistory.repository");
const userRepo = require("../repositories/user.repository");
const USER_STATE = require("../constants/userState");
const USER_ROLE = require("../constants/userRole");
const { toPage } = require("../utils/util");

exports.setMVPQuestion = async (id) => {
    const affectedRows = await pool.withTransaction(async (conn) => {
        const question = await questionRepo.findById(id, conn);
        if (!question) {
            const error = new Error("존재하지 않는 질문입니다.");
            error.status = 404;
            throw error;
        }
        const updated = await questionRepo.updateQuestionMVP(id, conn);
        await mvpHistoryRepo.create(id, conn);
        if (updated === 1) {
            await userRepo.addValue(question.userId, { money: 10 }, conn);
        }
        return updated;
    });

    return affectedRows;
}

exports.getReports = async (page, size) => {
    const result = await reportRepo.findAllWithUsers(page, size);

    return {
        data: result.rows.map(row => new Report(row)),
        unsolved: result.unsolvedCount,
        pagination: {
            page: page,
            size: size,
            totalCount: result.totalCount,
            totalPage: Math.ceil(result.totalCount / size)
        }
    }
}

exports.solveReport = async (id) => {
    const affectedRows = await reportRepo.updateSolved(id);
    if (affectedRows === 0) {
        const error = new Error("존재하지 않는 신고입니다.");
        error.status = 404;
        throw error;
    }
    return affectedRows;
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
    return await userRepo.update(id, { state: state });
}

exports.getAnswersByUserId = async (page, size, userId) => {
    const result = await answerRepo.findAllByUserId(page, size, userId);
    return toPage(result, page, size, Answer);
}

exports.getQuestionsByUserId = async (page, size, userId) => {
    const result = await questionRepo.findAllByUserId(page, size, userId);
    return toPage(result, page, size, Question);
}
