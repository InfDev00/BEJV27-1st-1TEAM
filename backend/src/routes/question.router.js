const express = require("express");

const questionController = require("../controllers/question.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateQuestion, validateQuestionQuery, validateQuestionOwner } = require("../middlewares/validations/question.validation");

const answerRouter = require("./answer.route");

const router = express.Router();

router.use("/:questionId/answers", answerRouter);

router.get("/", validateQuestionQuery, questionController.getAllQuestions);
router.get("/search", questionController.getQuestionByTitle);

router.get("/:id", questionController.getQuestionById);

router.post("/", authMiddleware, validateQuestion, questionController.createQuestion);
router.patch("/:id", authMiddleware, validateQuestion, validateQuestionOwner, questionController.updateQuestionById);
router.delete("/:id", authMiddleware, validateQuestionOwner, questionController.deleteQuestionById);

module.exports = router;