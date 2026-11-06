const express = require("express");

const answerController = require("../controllers/answer.controller");
const { validateAnswerOwner, validateQuestionOwner, validateQuestionAnswerMatch } = require("../middlewares/validation.middleware");
const authMiddleware = require("../middlewares/auth.middleware");


const router = express.Router({ mergeParams: true });

router.get("/", answerController.getAnswersByQuestionId);
router.post("/", authMiddleware, answerController.createAnswer);
router.put("/:answerId", authMiddleware, validateAnswerOwner,
    validateQuestionAnswerMatch, answerController.updateAnswer);
router.delete("/:answerId", authMiddleware, validateAnswerOwner, answerController.deleteAnswer);
router.put("/:answerId/accept", authMiddleware, validateQuestionOwner,
    validateQuestionAnswerMatch, answerController.acceptAnswer);

module.exports = router;