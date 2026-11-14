// 신고 입력 검증
const REPORT_TYPE = require("../../constants/reportType");
const { sendError, toStr, isBlank, isPositiveInt } = require("../../utils/util");

const validateCreateReport = (req, res, next) => {
    const targetType = toStr(req.body?.targetType);
    const targetId = req.body?.targetId;

    if (isBlank(targetType)) {
        return sendError(res, 400, "신고 유형을 입력해 주세요");
    }

    if (!Object.values(REPORT_TYPE).includes(targetType)) {
        return sendError(res, 400, "옳바른 신고 유형을 선택해주세요");
    }

    if (!isPositiveInt(targetId)) {
        return sendError(res, 400, "옳바른 신고 대상 ID를 입력해 주세요");
    }

    req.body.targetType = targetType;
    req.body.targetId = Number(targetId);   // 이후 계층에는 숫자로 전달
    next();
}

module.exports = { validateCreateReport };
