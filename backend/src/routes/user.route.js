const express = require("express");
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateUpdateUser, validateEmailQuery, validateNicknameQuery } = require("../middlewares/validations/auth.validation");

const router = express.Router();

// 중복확인 (회원가입 시 사용 → 인증 불필요). 중복이면 409
router.get("/check-email", validateEmailQuery, userController.checkEmail);
router.get("/check-nickname", validateNicknameQuery, userController.checkNickname);

router.use("/me", authMiddleware); // /me로 시작하는 url들은 전부 인증 미들웨어 걸기
// 마이페이지 기능 
router.get("/me", userController.getUserByAuth);
// 작성한 질문 목록
router.get("/me/questions", userController.getMyQuestions);
// 작성한 답변 목록 
router.get("/me/answers", userController.getMyAnswers);
// 좋아요를 선택한 질문 묵록 
router.get("/me/questions/heart", userController.getHeartQuestions);
// 채택된 답변 목록 
router.get("/me/answers/isAccepted", userController.getIsAcceptedAnswers);
// 본인 정보 수정
router.patch("/me", validateUpdateUser, userController.updateMyInfo);

// 내 홈짐/아이템 정보 조회 - 내가 가진 아이템 전체 조회
router.get("/me/housing", userController.getMyItems);
// 내 홈짐/아이템 정보 수정 - 배치 아이템 여부 변경
router.patch("/me/housing/:id", userController.placeMyItems);

router.get("/me/reports", userController.getReportsByAuth);

module.exports = router;
