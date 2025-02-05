const mongoose = require("mongoose");
const charge = new mongoose.Schema({
  transactionCharges: {
    type: String,
  },
  foodGst: {
    type: String,
  },
  advancePayment: {
    type: String,
  },
  comboAdvancePayment: {
    type: String,
  },
  bookingGst: {
    type: String,
  },
  // advancePaymentAmount: {
  //   type: Number,
  // },
  // advancePayment: {
  //   type: String,
  //   enum: ["online", "offline"],
  // },
  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});
module.exports = mongoose.model("charges", charge);
