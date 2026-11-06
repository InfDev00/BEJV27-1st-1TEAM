const express = require("express");

const adminController = require("../controllers/admin.controller");
const userController = require("../controllers/user.controller");
const answerController = require("../controllers/answer.controller");
const questionController = require("../controllers/question.controller");
const authMiddleware = require("../middlewares/auth.middleware");


const router = express.Router();

router.post("/questions/:questionId/mvp", authMiddleware, adminController.setMVP);
router.get("/reports", authMiddleware, adminController.getReports);
router.put("/users/:userId/block", authMiddleware, userController.blockUser);
router.get("/users/:userId/answers", authMiddleware, answerController.getAnswersByUserId);
router.get("/users/:userId/questions", authMiddleware, questionController.getAllQuestionsByUserId);

module.exports = router;