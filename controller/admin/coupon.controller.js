"use strict";

const mongoose = require("mongoose");
const ObjectId = mongoose.Types.ObjectId;
const { DateTime } = require("luxon");

// importing models
const Coupon = require("../../model/coupon");
const CouponUsage = require("../../model/couponUsage");

// add coupon
exports.addcoupon = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const cpnObj = new Coupon({
      title: req.body.title,
      couponCode: req.body.couponCode,
      amount: req.body.amount,
      fromDate: req.body.fromDate,
      couponCodeType: req.body.couponCodeType,
      toDate: req.body.toDate,
      description: req.body.description,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveCpn = await cpnObj.save();

    if (saveCpn) {
      res.status(200).json({ success: true, message: "Coupon has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all Coupon
exports.getAllCoupons = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ title: regex }, { couponCode: regex }],
      };
    }
    console.log(condition);

    const coupons = await Coupon.find(condition).sort({ logCreatedDate: -1 });

    return res.status(200).json({
      success: true,
      message: "Coupons have been retrieved successfully ",
      coupons: coupons,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit coupon
exports.editcoupon = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const coupon = await Coupon.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          title: req.body.title,
          couponCode: req.body.couponCode,
          amount: req.body.amount,
          fromDate: req.body.fromDate,
          toDate: req.body.toDate,
          description: req.body.description,
          couponCodeType: req.body.couponCodeType,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (coupon) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete coupon
exports.deleteCoupon = async function (req, res) {
  try {
    const coupon = await Coupon.findOneAndDelete({ _id: req.params.id });
    if (coupon) {
      return res
        .status(200)
        .json({ success: true, message: "Deleted successfully" });
    } else {
      return res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: "false", message: "Something went wrong" });
  }
};

/******************************************************************************************************
 * *************************************** FOR WEB **********************************************8*/
// get all user coupons
exports.getAllUserCoupons = async function (req, res) {
  try {
    const { DateTime } = require("luxon");
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const currentDate = istDateTime.toISO({ includeOffset: true });

    const coupons = await Coupon.find({
      fromDate: { $lte: currentDate },
      toDate: { $gte: currentDate },
    });

    let customerCoupons = [];
    for (let coupon of coupons) {
      const couponUseCount = await CouponUsage.countDocuments({
        couponId: coupon._id,
        customerId: req.userId,
      });
      // const userLimit = parseInt(coupon.limitForSameUser);
      // console.log(userLimit);
      // console.log("COUPONS :", coupon);

      if (couponUseCount <= 1) {
        customerCoupons.push(coupon);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Coupons have been retrieved successfully",
      coupons: customerCoupons,
    });
  } catch (err) {
    res
      .status(400)
      .json({ success: false, message: err.message ?? "Bad request" });
  }
};

// Apply coupon
exports.checkstatusApi = async function (req, res) {
  const { DateTime } = require("luxon");
  const istDateTime = DateTime.now().setZone("Asia/Kolkata");
  const currentDate = istDateTime.toISO({ includeOffset: true });

  try {
    // const logDate = new Date().toISOString();
    console.log(req.body);
    const amount = req.body.amount;

    let couponQuery = {};
    if (mongoose.Types.ObjectId.isValid(req.body.couponId)) {
      couponQuery = { _id: new ObjectId(req.body.couponId) };
    } else {
      couponQuery = { couponCode: req.body.couponId };
    }

    couponQuery.fromDate = { $lte: currentDate };
    couponQuery.toDate = { $gte: currentDate };
    couponQuery.status = "active";

    const coupon = await Coupon.findOne(couponQuery);

    if (!coupon) {
      return res.status(400).json({
        message: "Coupon does not found or invalid",
        couponAmount: 0,
      });
    }

    let couponAmount = 0;
    if (coupon.couponCodeType === "Percentage") {
      couponAmount = coupon.amount;
    } else if (coupon.couponCodeType === "Price") {
      couponAmount = coupon.amount;
    }
    // couponAmount = Math.min(couponAmount, coupon.maximumDiscount);

    return res.status(200).json({
      success: true,
      message: "Great! Coupon successfully redeemed for your booking",
      // couponAmount: couponAmount.toFixed(),
      couponAmount: couponAmount,
      couponCodeType: coupon.couponCodeType,
      coupon_Id: coupon._id,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
    });
  }
};
