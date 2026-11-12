const express = require("express");
const shopController = require("../controllers/shop.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/purchase/:itemId", authMiddleware, shopController.purchaseItem);

router.get("/categories", authMiddleware, shopController.getCategories);

router.get("/items", authMiddleware, shopController.getShopItems);

module.exports = router;