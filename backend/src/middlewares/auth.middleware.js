const userService = require("../services/user.service");
const jwt = require("jsonwebtoken");
const USER_STATE = require("../constants/userState.js");
const USER_ROLE = require("../constants/userRole.js");

function setUnauthorized(res, msg) {
    return res.status(401).json({ message: msg });
}

const authMiddleware = async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return setUnauthorized(res, "로그인이 필요합니다.");
    }

    const [type, token] = authorization.split(" ");

    if (type !== "Bearer" || !token) {
        return setUnauthorized(res, "잘못된 인증방법입니다.");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userService.findById(decoded.id);

        if (user?.state !== USER_STATE.ACTIVE)
            return setUnauthorized(res, "유효하지 않은 사용자입니다.");
        req.user = user; // {id, role}

        next();
    } catch (err) {
        return setUnauthorized(res, "유효하지 않은 토큰입니다.");
    }
};

// authMiddleware 뒤에 사용 (req.user 필요)
const validateAdmin = (req, res, next) => {
    if (req.user.role !== USER_ROLE.ADMIN) return res.status(403).json({ message: "관리자 권한입니다." });
    next();
}

module.exports = { authMiddleware, validateAdmin };
