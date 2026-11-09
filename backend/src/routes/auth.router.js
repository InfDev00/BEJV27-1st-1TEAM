const express = require("express");

const authController = require("../controllers/auth.controller");
const { validateRegister, validateLogin } = require("../middlewares/validation.middleware");
const { authMiddleware } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);
router.put("/unregister", authMiddleware, authController.unregister);

module.exports = router;