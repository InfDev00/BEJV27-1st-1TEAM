const userService = require("../services/user.service");
const jwt = require("jsonwebtoken");
const USER_STATE = require("../constants/userState.js");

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

authMiddleware.optional = (req, res, next) => {
    req.headers.authorization ? authMiddleware(req, res, next) : next();
}

module.exports = authMiddleware;
