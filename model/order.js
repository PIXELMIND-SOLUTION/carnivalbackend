const mongoose = require("mongoose");

const order = new mongoose.Schema(
  {
    date: {
      type: String,
      trim: true,
    },
    time: {
      type: String,
      trim: true,
    },
    orderNo: {
      type: String,
      trim: true,
      index: true,
      unique: true,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      trim: true,
    },
    customerName: {
      type: String,
      trim: true,
    },
    customerPhone: {
      type: String,
      trim: true,
    },
    gst: {
      type: String,
      trim: true,
    },
    subAmount: {
      type: String,
      trim: true,
    },
    couponAmount: {
      type: String,
      trim: true,
    },
    totalAmount: {
      type: String,
      trim: true,
    },
    invoice: {
      type: String,
      trim: true,
    },
    products: {
      type: Array,
    },
    onlinePrice: {
      type: String,
      trim: true,
      default: "0",
    },
    cashPrice: {
      type: String,
      trim: true,
      default: "0",
    },
    moneyType: {
      type: String,
      trim: true,
      enum: ["Cash", "Card", "Split"],
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    adminName: {
      type: String,
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    staffName: {
      type: String,
    },
    theatreName: {
      type: String,
    },
    occasionName: {
      type: String,
    },
    logCreatedDate: {
      type: String,
    },
    logModifiedDate: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", order);
