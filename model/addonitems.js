const mongoose = require("mongoose");
const addonitem = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    trim: true,
  },
  name: {
    type: String,
    default: "",
  },
  price: {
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
module.exports = mongoose.model("addonitems", addonitem);
