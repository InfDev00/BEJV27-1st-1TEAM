const express = require("express");

const questionController = require("../controllers/question.controller");

const router = express.Router();

router.get("/", questionController.getAllQuestions);
router.get("/published", questionController.getAllPublishedQuestions);
router.get("/search", questionController.getQuestionByTitle);

router.get("/:id", questionController.getQuestionById);

router.post("/", questionController.createQuestion);
router.put("/:id", questionController.updateQuestionById);
router.delete("/:id", questionController.deleteQuestionById);

module.exports = router;