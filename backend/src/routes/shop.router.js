const express = require("express");
const shopController = require("../controllers/shop.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/purchase/:itemId", authMiddleware, shopController.purchaseItem);

module.exports = router;