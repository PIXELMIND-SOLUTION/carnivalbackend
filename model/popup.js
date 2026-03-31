const mongoose = require("mongoose");
const popup = new mongoose.Schema({
  image: {
    type: String,
  },
  popupBoolean: {
    type: Boolean,
    trim: true,
    default: false,
  },
  title: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  modalEnabled: {
    type: Boolean,
    trim: true,
    default: false,
  },

    type: { type: String, default: "Carnivalcastle" }, // default set


  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});
module.exports = mongoose.model("popups", popup);
