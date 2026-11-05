const express = require("express");

const answerController = require("../controllers/answer.controller");
const { validateAnswerOwner, validateQuestionOwner } = require("../middlewares/validation.middleware");
const authMiddleware = require("../middlewares/auth.middleware");


const router = express.Router({ mergeParams: true });

router.get("/", answerController.getAnswers);
router.post("/", authMiddleware, answerController.createAnswer);
router.put("/:answerId", authMiddleware, validateAnswerOwner, answerController.updateAnswer);
router.delete("/:answerId", authMiddleware, validateAnswerOwner, answerController.deleteAnswer);
router.put("/:answerId/accept", authMiddleware, validateQuestionOwner, answerController.acceptAnswer);

module.exports = router;