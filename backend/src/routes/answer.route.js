const express = require("express");

const answerController = require("../controllers/answer.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateParams } = require("../middlewares/validations/common.validation");
const { validateQuestionOwner } = require("../middlewares/validations/question.validation");
const { validateAnswer, validateAnswerOwner } = require("../middlewares/validations/answer.validation");

const router = express.Router({ mergeParams: true });

// 질문 존재·차단 여부 확인은 answer.service 에서 처리
router.get("/", validateParams, answerController.getAnswersByQuestionId);
router.post("/", authMiddleware, validateParams, validateAnswer, answerController.createAnswer);
router.patch("/:answerId", authMiddleware, validateParams, validateAnswer, validateAnswerOwner, answerController.updateAnswer);
router.delete("/:answerId", authMiddleware, validateParams, validateAnswerOwner, answerController.deleteAnswer);
router.patch("/:answerId/accept", authMiddleware, validateParams, validateQuestionOwner, answerController.acceptAnswer);

module.exports = router;
