const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const orderController = require("../controllers/orderController");
const hasAuthApi = require("../middlewares/hasAuthAPI");

router.post("/send-otp", authController.sendOTP);
router.post("/register", authController.registerFromAPI);
router.post("/login", authController.loginFromAPI);

router.post("/order", hasAuthApi, orderController.order);

module.exports = router;
