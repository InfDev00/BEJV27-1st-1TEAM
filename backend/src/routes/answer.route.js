const express = require("express");

const answerController = require("../controllers/answer.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");
const { validateAnswer, valdiateParams } = require("../middlewares/validation.middleware");

const router = express.Router({ mergeParams: true });

// valdiateParams: questionId·answerId 양의 정수 검사 (라우트별로 걸어야 :answerId 까지 보임)
// 존재·소유권·질문-답변 일치 검사는 answer.service 에서 처리
router.get("/", valdiateParams, answerController.getAnswersByQuestionId);
router.post("/", authMiddleware, valdiateParams, validateAnswer, answerController.createAnswer);
router.put("/:answerId", authMiddleware, valdiateParams, validateAnswer, answerController.updateAnswer);
router.delete("/:answerId", authMiddleware, valdiateParams, answerController.deleteAnswer);
router.put("/:answerId/accept", authMiddleware, valdiateParams, answerController.acceptAnswer);

module.exports = router;