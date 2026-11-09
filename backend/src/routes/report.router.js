const express = require("express");
const reportController = require("../controllers/report.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateCreateReport } = require("../middlewares/validations/report.validation");

const router = express.Router({ mergeParams: true });

router.post("/", authMiddleware, validateCreateReport, reportController.createReport);

module.exports = router;