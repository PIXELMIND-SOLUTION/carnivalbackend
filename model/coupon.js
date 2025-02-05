const mongoose = require("mongoose");
const coupon = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
  },
  couponCode: {
    type: String,
    trim: true,
  },
  couponCodeType: {
    type: String,
    enum: ["Price", "Percentage", ""],
    default: "",
  },
  amount: {
    type: String,
    default: "0",
  },
  fromDate: {
    type: String,
  },
  toDate: {
    type: String,
  },
  description: {
    type: String,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});

module.exports = mongoose.model("coupons", coupon);
