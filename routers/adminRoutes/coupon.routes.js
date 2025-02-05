const express = require("express");
const couponRoutes = express.Router();

// controller
const couponController = require("../../controller/admin/coupon.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// routes
// add coupon
couponRoutes.post("/addcoupon", verifyAdminToken, couponController.addcoupon);

// getall coupons
couponRoutes.post(
  "/getallcoupons",
  verifyAdminToken,
  couponController.getAllCoupons
);

// edit coupons
couponRoutes.put(
  "/editcoupon/:id",
  verifyAdminToken,
  couponController.editcoupon
);

// delete faq
couponRoutes.delete(
  "/deletecoupon/:id",
  verifyAdminToken,
  couponController.deleteCoupon
);

module.exports = couponRoutes;
