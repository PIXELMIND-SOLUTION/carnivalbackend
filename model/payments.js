const mongoose = require("mongoose");
const payment = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  subtotal: {
    type: Number,
  },
  gst: {
    type: String,
  },
  couponCode: {
    type: String,
    trim: true,
  },

  amount: {
    type: Number,
  },
  // user details
  userName: {
    type: String,
  },
  userEmail: {
    type: String,
  },
  userPhone: {
    type: String,
  },
  transactionId: {
    type: String,
  },
  transactionStatus: {
    type: String,
    default: "pending",
  },
  //
  couponId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  couponAmount: {
    type: Number,
  },
  extraPersonPrice: {
    type: Number,
    default: 0,
  },
  //
  paymentType: {
    type: String,
    enum: ["partialpayment", "fullpayment", 'online'],
  },
  advancePayment: {
    type: String,
  },
  remainingAmount: {
    type: String,
  },
  totalPrice: {
    type: Number,
  },
  logCreatedDate: {
    type: String,
    trim: true,
  },
  logModifiedDate: {
    type: String,
    trim: true,
  },
});
module.exports = mongoose.model("payments", payment);

// couponDiscount: {
//   type: String,
//   trim: true,
// },
