const express = require("express");

const adminController = require("../controllers/admin.controller");
const { validateParams } = require("../middlewares/validations/common.validation");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateAdmin } = require("../middlewares/validations/admin.validation");


const router = express.Router();

router.patch("/questions/:questionId/mvp", authMiddleware, validateAdmin, validateParams, adminController.toggleMVP);

router.get("/reports", authMiddleware, validateAdmin, adminController.getReports);
router.patch("/reports/:reportId/solve", authMiddleware, validateAdmin, validateParams, adminController.solveReport);

router.get("/users", authMiddleware, validateAdmin, adminController.getAllUser);
router.get("/users/:userId", authMiddleware, validateAdmin, validateParams, adminController.getUser);
router.patch("/users/:userId/block", authMiddleware, validateAdmin, validateParams, adminController.blockUser);
router.patch("/users/:userId/unblock", authMiddleware, validateAdmin, validateParams, adminController.unblockUser);
router.get("/users/:userId/answers", authMiddleware, validateAdmin, validateParams, adminController.getUserAnswers);
router.get("/users/:userId/questions", authMiddleware, validateAdmin, validateParams, adminController.getUserQuestions);

module.exports = router;
