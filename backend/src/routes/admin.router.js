const express = require("express");

const adminController = require("../controllers/admin.controller");
const authMiddleware = require("../middlewares/auth.middleware");


const router = express.Router();

router.post("/questions/:questionId/mvp", authMiddleware, adminController.setMVP);
router.get("/reports", authMiddleware, adminController.getReports);

module.exports = router;