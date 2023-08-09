const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const hasAuthAdmin = require("../middlewares/hasAuthAdmin");
const hasAuthAmbulance = require("../middlewares/hasAuthAmbulance");
const adminController = require("../controllers/adminController");

router.get("/login", authController.loginFromWeb);
router.post("/login", authController.loginFromWebPost);
router.get("/logout", authController.logout);

router.get("/", adminController.index);
router.get("/admin", hasAuthAdmin, adminController.home);
router.get("/admin/users", hasAuthAdmin, adminController.users);
router.get("/admin/users/delete/:id", hasAuthAdmin, adminController.deleteUser);
router.get("/admin/orders", hasAuthAdmin, adminController.orders);
router.get(
  "/admin/orders/delete/:id",
  hasAuthAdmin,
  adminController.deleteOrder
);
router.get("/admin/ambulances", hasAuthAdmin, adminController.ambulances);
router.post(
  "/admin/ambulances/create",
  hasAuthAdmin,
  adminController.createAmbulance
);
router.get(
  "/admin/ambulances/delete/:id",
  hasAuthAdmin,
  adminController.deleteAmbulance
);
router.get(
  "/admin/ambulances/send-ambulance/:order_id",
  hasAuthAdmin,
  adminController.sendAmbulance
);
router.post(
  "/admin/ambulances/send-ambulance/:order_id",
  hasAuthAdmin,
  adminController.sendAmbulancePost
);

module.exports = router;
