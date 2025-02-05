const mongoose = require("mongoose");

const orderProducts = new mongoose.Schema(
  {
    date: {
      type: String,
      trim: true,
    },
    time: {
      type: String,
      trim: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      trim: true,
    },
    orderNo: {
      type: String,
      trim: true,
      index: true,
    },
    stockId: {
      type: mongoose.Schema.Types.ObjectId,
      trim: true,
    },
    stockName: {
      type: String,
      trim: true,
    },
    stockImage: {
      type: String,
      trim: true,
    },
    quantity: {
      type: String,
      trim: true,
    },
    amount: {
      type: String,
      trim: true,
    },
    totalprice: {
      type: Number,
    },
    tax: {
      type: String,
      trim: true,
    },
    totalAmount: {
      type: Number,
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
    logCreatedDate: {
      type: String,
    },
    logModifiedDate: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("OrderProducts", orderProducts);
