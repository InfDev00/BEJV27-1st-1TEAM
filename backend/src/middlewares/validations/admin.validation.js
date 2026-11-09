// 관리자 권한 검증
const USER_ROLE = require("../../constants/userRole.js");
const { sendError } = require("../../utils/util");

// authMiddleware 뒤에 사용 (req.user 필요)
const validateAdmin = (req, res, next) => {
    if (req.user.role !== USER_ROLE.ADMIN) return sendError(res, 403, "관리자 권한입니다.");
    next();
}

module.exports = { validateAdmin };
