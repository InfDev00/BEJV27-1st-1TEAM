const express = require("express");

const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { validateRegister, validateLogin } = require("../middlewares/validations/auth.validation");

const router = express.Router();

router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);
router.patch("/unregister", authMiddleware, authController.unregister);

module.exports = router;