const express = require("express");

const questionController = require("../controllers/question.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateQuestion, validateQuestionQuery, validateQuestionOwner } = require("../middlewares/validations/question.validation");
const { validateParams } = require("../middlewares/validations/common.validation");

const answerRouter = require("./answer.route");

const router = express.Router();

router.use("/:questionId/answers", answerRouter);

router.get("/", authMiddleware.optional, validateQuestionQuery, questionController.getAllQuestions);
router.get("/search", questionController.getQuestionByTitle);

router.get("/mvp", questionController.getAllQuestionsByMVP);

router.get("/:id", authMiddleware.optional, validateParams, questionController.getQuestionById);

router.post("/", authMiddleware, validateQuestion, questionController.createQuestion);
router.patch("/:id", authMiddleware, validateParams, validateQuestion, validateQuestionOwner, questionController.updateQuestionById);
router.delete("/:id", authMiddleware, validateParams, validateQuestionOwner, questionController.deleteQuestionById);

router.post("/:id/likes", authMiddleware, validateParams, questionController.createLike);
router.delete("/:id/likes", authMiddleware, validateParams, questionController.deleteLike);

module.exports = router;