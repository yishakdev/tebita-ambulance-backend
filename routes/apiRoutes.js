const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const orderController = require("../controllers/orderController");
const hasAuthApi = require("../middlewares/hasAuthAPI");
const hasAuthAmbulance = require("../middlewares/hasAuthAmbulance");
const ambulanceController = require("../controllers/ambulanceController");

router.post("/send-otp", authController.sendOTP);
router.post("/register", authController.registerFromAPI);
router.post("/login", authController.loginFromAPI);

router.post("/order", hasAuthApi, orderController.order);

router.post("/ambulance/login", ambulanceController.login);
router.post(
  "/ambulance/check-request",
  hasAuthAmbulance,
  ambulanceController.checkForRequests
);
router.post(
  "/ambulance/finish-order/:order_id",
  hasAuthAmbulance,
  ambulanceController.finishOrder
);

module.exports = router;
