const mongoose = require("mongoose");
const extrapersons = new mongoose.Schema({
  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  theatreName: {
    type: String,
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  bookingOrderId: {
    type: String,
  },
  noOfPersons: {
    type: Number,
  },
  extraPersonPrice: {
    type: Number,
  },
  addOnPersonsPrice: {
    type: Number,
  },
  previousTotalPrice: {
    type: Number,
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
module.exports = mongoose.model("extrapersons", extrapersons);
