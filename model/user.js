const mongoose = require("mongoose");
const user = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  orderId: {
    type: String,
  },
  userId: {
    type: String,
  },
  name: {
    type: String,
  },
  phone: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    default: "",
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
module.exports = mongoose.model("users", user);
