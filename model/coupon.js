const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema({
theaters: [{ type: mongoose.Schema.Types.ObjectId, ref: "theatres" }],
  slots: [{ type: String }],    // array of slot strings
  days: [{ type: String }],     // array of days (like ["Monday", "Tuesday"])
  discountType: {               // e.g. "Price" or "Percentage"
    type: String,
    enum: ["Price", "Percentage", "fixed"],
    default: "",
  },
  value: {                     // discount value (number or string)
    type: String,
    default: "0",
  },
  title: {
    type: String,
    trim: true,
  },
  couponCode: {
    type: String,
    trim: true,
    unique: true,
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
  description: {
    type: String,
    default: "",
  },
  fromDate: {
    type: String,
    default: "",
  },
  toDate: {
    type: String,
    default: "",
  },
  websiteFor: {                // new field from frontend
    type: String,
    default: "",
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
    hide: { type: Boolean, default: false }, // Added hide field with default false
  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});

module.exports = mongoose.model("Coupon", couponSchema);
