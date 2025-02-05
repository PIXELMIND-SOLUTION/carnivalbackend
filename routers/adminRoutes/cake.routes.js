const express = require("express");
const cakeRoutes = express.Router();

// controller
const cakeController = require("../../controller/admin/cakes.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_cakeImg } = require("../../middleware/uploadImage");

// routes
// add coupon
cakeRoutes.post(
  "/addcake",
  verifyAdminToken,
  upload_cakeImg.single("image"),
  cakeController.addcake
);

// getall coupons
cakeRoutes.post(
  "/getallcakes",
  verifyAdminToken,
  upload_cakeImg.none(),
  cakeController.getAllcakes
);

// edit coupons
cakeRoutes.put(
  "/editcake/:id",
  verifyAdminToken,
  upload_cakeImg.single("image"),
  cakeController.editcake
);

// delete faq
cakeRoutes.delete(
  "/deletecake/:id",
  verifyAdminToken,
  upload_cakeImg.none(),
  cakeController.deletecake
);

module.exports = cakeRoutes;
