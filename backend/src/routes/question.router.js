const express = require("express");

const questionController = require("../controllers/question.controller");
const { validateQuestion, validateQuestionOwner } = require("../middlewares/validation.middleware");
const authMiddleware = require("../middlewares/auth.middleware");

const answerRouter = require("./answer.route");

const router = express.Router();

router.use("/:questionId/answers", answerRouter);

router.get("/", questionController.getAllQuestions);
router.get("/published", questionController.getAllPublishedQuestions);
router.get("/search", questionController.getQuestionByTitle);

router.get("/:id", questionController.getQuestionById);

router.post("/", authMiddleware, validateQuestion, questionController.createQuestion);
router.put("/:id", authMiddleware, validateQuestion, validateQuestionOwner, questionController.updateQuestionById);
router.delete("/:id", authMiddleware, validateQuestionOwner, questionController.deleteQuestionById);

module.exports = router;