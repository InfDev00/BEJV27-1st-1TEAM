const express = require("express");

const adminController = require("../controllers/admin.controller");
const { validateParams } = require("../middlewares/validations/common.validation");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateAdmin } = require("../middlewares/validations/admin.validation");


const router = express.Router();

router.post("/questions/:questionId/mvp", authMiddleware, validateAdmin, validateParams, adminController.setMVP);

router.get("/reports", authMiddleware, validateAdmin, validateParams, adminController.getReports);
router.get("/reports/unsolved/count", authMiddleware, validateAdmin, adminController.getUnsolvedReportCount);
router.put("/reports/:reportId/solve", authMiddleware, validateAdmin, validateParams, adminController.solveReport);

router.get("/users/:userId", authMiddleware, validateAdmin, validateParams, adminController.getUser);
router.put("/users/:userId/block", authMiddleware, validateAdmin, validateParams, adminController.blockUser);
router.put("/users/:userId/unblock", authMiddleware, validateAdmin, validateParams, adminController.unblockUser);
router.get("/users/:userId/answers", authMiddleware, validateAdmin, validateParams, adminController.getUserAnswers);
router.get("/users/:userId/questions", authMiddleware, validateAdmin, validateParams, adminController.getUserQuestions);

module.exports = router;
