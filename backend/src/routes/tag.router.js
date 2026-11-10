const express = require("express");

const tagController = require("../controllers/tag.controller");

const router = express.Router();

router.get("/", tagController.getAll);

module.exports = router;