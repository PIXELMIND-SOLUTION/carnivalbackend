const mongoose = require("mongoose");
const couponUsage = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  couponId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  couponCode: {
    type: String,
  },
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});

module.exports = mongoose.model("couponUsages", couponUsage);
