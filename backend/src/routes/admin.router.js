const express = require("express");

const adminController = require("../controllers/admin.controller");
const { validateAdmin, valdiateParams, validateUserExists } = require("../middlewares/validation.middleware");
const authMiddleware = require("../middlewares/auth.middleware");


const router = express.Router();

router.post("/questions/:questionId/mvp", authMiddleware, validateAdmin, valdiateParams, adminController.setMVP);
router.get("/reports", authMiddleware, validateAdmin, valdiateParams, adminController.getReports);
router.get("/reports/unsolved/count", authMiddleware, validateAdmin, adminController.getUnsolvedReportCount);
router.put("/reports/:reportId/solve", authMiddleware, validateAdmin, valdiateParams, adminController.solveReport);
router.put("/users/:userId/block", authMiddleware, validateAdmin, valdiateParams, adminController.blockUser);
router.put("/users/:userId/unblock", authMiddleware, validateAdmin, valdiateParams, adminController.unblockUser);
router.get("/users/:userId/answers", authMiddleware, validateAdmin, valdiateParams, validateUserExists, adminController.getUserAnswers);
router.get("/users/:userId/questions", authMiddleware, validateAdmin, valdiateParams, validateUserExists, adminController.getUserQuestions);

module.exports = router;
