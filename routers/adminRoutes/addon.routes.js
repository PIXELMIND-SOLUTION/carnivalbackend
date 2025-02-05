const express = require("express");
const addonRoutes = express.Router();

// controller
const addonController = require("../../controller/admin/addons.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_addonImg } = require("../../middleware/uploadImage");

// routes
// add coupon
addonRoutes.post(
  "/addaddon",
  verifyAdminToken,
  upload_addonImg.single("image"),
  addonController.addADDON
);

// getall coupons
addonRoutes.post(
  "/getalladdons",
  verifyAdminToken,
  upload_addonImg.none(),
  addonController.getAlladdons
);

// edit coupons
addonRoutes.put(
  "/editaddon/:id",
  verifyAdminToken,
  upload_addonImg.single("image"),
  addonController.editaddon
);

// delete faq
addonRoutes.delete(
  "/deleteaddon/:id",
  verifyAdminToken,
  upload_addonImg.none(),
  addonController.deleteaddon
);

module.exports = addonRoutes;
