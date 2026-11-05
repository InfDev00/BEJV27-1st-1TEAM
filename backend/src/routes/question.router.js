const express = require("express");

const questionController = require("../controllers/question.controller");
const answerRouter = require("./answer.route");

const router = express.Router();

router.use("/:questionId/answers", answerRouter);
router.get("/", questionController.getAllQuestions);

module.exports = router;