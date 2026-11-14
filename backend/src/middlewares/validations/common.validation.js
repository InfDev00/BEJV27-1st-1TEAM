// 여러 도메인 validation 에서 공용으로 쓰는 미들웨어 (헬퍼 함수는 utils/util)
const { sendError, isPositiveInt } = require("../../utils/util");

// 경로 파라미터가 모두 양의 정수인지 (라우트별로 걸어야 하위 라우트 파라미터까지 보임)
const validateParams = (req, res, next) => {
    for (const [key, value] of Object.entries(req.params)) {
        if (!isPositiveInt(value)) return sendError(res, 400, `잘못된 ${key} 입니다.`);
    }
    next();
}

module.exports = { validateParams };