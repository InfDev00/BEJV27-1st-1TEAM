const express = require("express");

const questionController = require("../controllers/question.controller");
const { validateQuestion } = require("../middlewares/validation.middleware");
const answerRouter = require("./answer.route");

const router = express.Router();

router.use("/:questionId/answers", answerRouter);

router.get("/", questionController.getAllQuestions);
router.get("/published", questionController.getAllPublishedQuestions);
router.get("/search", questionController.getQuestionByTitle);

router.get("/:id", questionController.getQuestionById);

router.post("/", validateQuestion, questionController.createQuestion);
router.put("/:id", validateQuestion, questionController.updateQuestionById);
router.delete("/:id", questionController.deleteQuestionById);

module.exports = router;