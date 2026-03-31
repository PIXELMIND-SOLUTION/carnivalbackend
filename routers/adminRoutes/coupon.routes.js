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

couponRoutes.get(
  "/getallbingenjoycoupons",
  couponController.getBingenjoyCoupons
);



couponRoutes.get(
  "/getallcarnivalcoupons",
  couponController.getCarnivalCoupons
);



/// redeeem routes

couponRoutes.post("/addredeem", couponController.createRedeemAmount);
couponRoutes.get("/allredeem", couponController.getAllRedeemAmounts);
couponRoutes.put("/updateredeem/:id", couponController.updateRedeemAmount);
couponRoutes.delete("/deleteredeem/:id", couponController.deleteRedeemAmount);


module.exports = couponRoutes;
