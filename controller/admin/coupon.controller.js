"use strict";

const mongoose = require("mongoose");
const ObjectId = mongoose.Types.ObjectId;
const { DateTime } = require("luxon");

// importing models
const Coupon = require("../../model/coupon");
const CouponUsage = require("../../model/couponUsage");
const RedeemAmount = require("../../model/RedeemAmount");

exports.addcoupon = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Destructure request body for convenience
    const {
      theaters,
      slots,
      days,
      discountType,
      value,
      title,
      couponCode,
      couponCodeType,
      amount,
      description,
      fromDate,
      toDate,
      websiteFor,
      hide, // Added hide field
    } = req.body;

    // Create coupon object as per schema
    const cpnObj = new Coupon({
      theaters: theaters || [],
      slots: slots || [],
      days: days || [],
      discountType: discountType || "",
      value: value || "0",
      title: title?.trim() || "",
      couponCode: couponCode?.trim() || "",
      couponCodeType: couponCodeType || "",
      amount: amount || "0",
      description: description || "",
      fromDate: fromDate || "",
      toDate: toDate || "",
      websiteFor: websiteFor || "",
      hide: hide || false, // Added hide field
      logCreatedDate: logDate,
      logModifiedDate: logDate,
      status: "active",
    });

    const saveCpn = await cpnObj.save();

    if (saveCpn) {
      return res.status(200).json({ success: true, message: "Coupon has been added" });
    } else {
      return res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};
// get all Coupon
exports.getAllCoupons = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");

    if (req.query.searchQuery && req.query.searchQuery.trim() !== "") {
      condition = {
        $or: [{ title: regex }, { couponCode: regex }],
      };
    }

    // Find coupons and populate theaters with only 'name' field
    const coupons = await Coupon.find(condition)
      .populate("theaters", "name") // Populate theaters, select only 'name'
      .sort({ logCreatedDate: -1 });

    return res.status(200).json({
      success: true,
      message: "Coupons have been retrieved successfully",
      coupons: coupons,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};


exports.getCarnivalCoupons = async function (req, res) {
  try {
    let condition = {
      websiteFor: { $in: ["carnivalcastle", "both"] }, // Match Carnival Castle and Both
      hide: { $ne: true } // Only show coupons where hide is NOT true (i.e., false or not set)
    };

    if (req.query.searchQuery && req.query.searchQuery.trim() !== "") {
      const regex = new RegExp(req.query.searchQuery, "i");
      condition.$or = [{ title: regex }, { couponCode: regex }];
    }

    const coupons = await Coupon.find(condition)
      .populate("theaters", "name")
      .sort({ logCreatedDate: -1 });

    return res.status(200).json({
      success: true,
      message: "Carnival Castle coupons fetched successfully",
      coupons,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};


exports.getBingenjoyCoupons = async function (req, res) {
  try {
    let condition = {
      websiteFor: { $in: ["bingenjoy", "both"] }, // Match Bingenjoy and Both
      hide: { $ne: true } // Only show coupons where hide is NOT true (i.e., false or not set)
    };

    if (req.query.searchQuery && req.query.searchQuery.trim() !== "") {
      const regex = new RegExp(req.query.searchQuery, "i");
      condition.$or = [{ title: regex }, { couponCode: regex }];
    }

    const coupons = await Coupon.find(condition)
      .populate("theaters", "name")
      .sort({ logCreatedDate: -1 });

    return res.status(200).json({
      success: true,
      message: "Bingenjoy coupons fetched successfully",
      coupons,
    });
  } catch (err) {
    console.error(err);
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
          hide: req.body.hide, // Added hide field
          theaters: req.body.theaters || [], // Added theaters field if missing
          slots: req.body.slots || [], // Added slots field if missing
          days: req.body.days || [], // Added days field if missing
          discountType: req.body.discountType || "", // Added discountType field if missing
          value: req.body.value || "0", // Added value field if missing
          websiteFor: req.body.websiteFor || "", // Added websiteFor field if missing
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




// 1. CREATE - Add new redeem amount
exports.createRedeemAmount = async (req, res) => {
  try {
    const { amount, redeemablePoints, pointsToRupees, rupeeValue, status = "active" } = req.body;

    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid booking amount"
      });
    }

    if (!redeemablePoints || redeemablePoints <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid redeemable points"
      });
    }

    if (!pointsToRupees || pointsToRupees <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid points to rupees conversion"
      });
    }

    if (!rupeeValue || rupeeValue <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid rupee value"
      });
    }

    // Check for duplicate amount (if needed)
    const existingRedeemAmount = await RedeemAmount.findOne({
      amount: parseFloat(amount),
      status: "active"
    });

    if (existingRedeemAmount) {
      return res.status(400).json({
        success: false,
        message: "A redeem amount with this booking amount already exists"
      });
    }

    // Create new redeem amount
    const newRedeemAmount = new RedeemAmount({
      amount: parseFloat(amount),
      redeemablePoints: parseInt(redeemablePoints),
      pointsToRupees: parseInt(pointsToRupees),
      rupeeValue: parseFloat(rupeeValue),
      status: status
    });

    const savedRedeemAmount = await newRedeemAmount.save();

    res.status(201).json({
      success: true,
      message: "Redeem amount created successfully",
      data: savedRedeemAmount
    });

  } catch (error) {
    console.error("Error creating redeem amount:", error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate entry found",
        error: "A similar redeem amount already exists"
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Error creating redeem amount",
      error: error.message
    });
  }
};
// 2. READ - Get all redeem amounts
exports.getAllRedeemAmounts = async function(req, res) {
  try {
    const redeemAmounts = await RedeemAmount.find()
      .sort({ createdAt: -1 }); // Latest first

    res.status(200).json({
      success: true,
      count: redeemAmounts.length,
      data: redeemAmounts
    });

  } catch (error) {
    console.error("Error fetching redeem amounts:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching redeem amounts",
      error: error.message
    });
  }
};

// 3. UPDATE - Update redeem amount
exports.updateRedeemAmount = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, redeemablePoints, pointsToRupees, rupeeValue, status } = req.body;

    // Check if ID is valid
    if (!id || id === "Not selected") {
      return res.status(400).json({
        success: false,
        message: "Invalid redeem amount ID"
      });
    }

    // Check if exists
    const existingRedeemAmount = await RedeemAmount.findById(id);
    if (!existingRedeemAmount) {
      return res.status(404).json({
        success: false,
        message: "Redeem amount not found"
      });
    }

    // Prepare update data
    const updateData = {};
    if (amount !== undefined && amount !== "") {
      updateData.amount = parseFloat(amount);
    }
    if (redeemablePoints !== undefined && redeemablePoints !== "") {
      updateData.redeemablePoints = parseInt(redeemablePoints);
    }
    if (pointsToRupees !== undefined && pointsToRupees !== "") {
      updateData.pointsToRupees = parseInt(pointsToRupees);
    }
    if (rupeeValue !== undefined && rupeeValue !== "") {
      updateData.rupeeValue = parseFloat(rupeeValue);
    }
    if (status !== undefined) {
      updateData.status = status;
    }

    // Check for duplicate amount (excluding current document)
    if (amount !== undefined && amount !== "") {
      const duplicateCheck = await RedeemAmount.findOne({
        amount: parseFloat(amount),
        _id: { $ne: id },
        status: "active"
      });

      if (duplicateCheck) {
        return res.status(400).json({
          success: false,
          message: "A redeem amount with this booking amount already exists"
        });
      }
    }

    // Update the document
    const updatedRedeemAmount = await RedeemAmount.findByIdAndUpdate(
      id,
      updateData,
      { 
        new: true, 
        runValidators: true,
        context: 'query'
      }
    );

    res.status(200).json({
      success: true,
      message: "Redeem amount updated successfully",
      data: updatedRedeemAmount
    });

  } catch (error) {
    console.error("Error updating redeem amount:", error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: errors
      });
    }
    
    // Handle CastError (invalid ID)
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid redeem amount ID format"
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Error updating redeem amount",
      error: error.message
    });
  }
};

// 4. DELETE - Delete redeem amount
exports.deleteRedeemAmount = async function(req, res) {
  try {
    const { id } = req.params;

    const redeemAmount = await RedeemAmount.findById(id);
    if (!redeemAmount) {
      return res.status(404).json({
        success: false,
        message: "Redeem amount not found"
      });
    }

    await RedeemAmount.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Redeem amount deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting redeem amount:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting redeem amount",
      error: error.message
    });
  }
};