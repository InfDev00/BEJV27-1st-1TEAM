const express = require("express");

const questionController = require("../controllers/question.controller");
const { validateQuestion } = require("../middlewares/validation.middleware");
const { authMiddleware } = require("../middlewares/auth.middleware");

const answerRouter = require("./answer.route");

const router = express.Router();

router.use("/:questionId/answers", answerRouter);

router.get("/", questionController.getAllQuestions);
router.get("/search", questionController.getQuestionByTitle);

router.get("/:id", questionController.getQuestionById);

router.post("/", authMiddleware, validateQuestion, questionController.createQuestion);
// 소유권 검사는 question.service 에서 처리
router.put("/:id", authMiddleware, validateQuestion, questionController.updateQuestionById);
router.delete("/:id", authMiddleware, questionController.deleteQuestionById);

module.exports = router;