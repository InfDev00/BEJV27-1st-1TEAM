const Report = require("../model/report.model");
const reportRepo = require("../repositories/report.repository");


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