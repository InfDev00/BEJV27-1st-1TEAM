const express = require("express");

const adminController = require("../controllers/admin.controller");
const userController = require("../controllers/user.controller");
const answerController = require("../controllers/answer.controller");
const questionController = require("../controllers/question.controller");
const { validateAdmin, valdiateParams, validateUserExists } = require("../middlewares/validation.middleware");
const authMiddleware = require("../middlewares/auth.middleware");


const router = express.Router();

router.post("/questions/:questionId/mvp", authMiddleware, validateAdmin, valdiateParams, adminController.setMVP);
router.get("/reports", authMiddleware, validateAdmin, valdiateParams, adminController.getReports);
router.put("/reports/:reportId/solve", authMiddleware, validateAdmin, valdiateParams, adminController.solveReport);
router.put("/users/:userId/block", authMiddleware, validateAdmin, valdiateParams, userController.blockUser);
router.put("/users/:userId/unblock", authMiddleware, validateAdmin, valdiateParams, userController.unblockUser);
router.get("/users/:userId/answers", authMiddleware, validateAdmin, valdiateParams, validateUserExists, answerController.getAnswersByUserId);
router.get("/users/:userId/questions", authMiddleware, validateAdmin, valdiateParams, validateUserExists, questionController.getAllQuestionsByUserId);

module.exports = router;