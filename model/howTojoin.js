const mongoose = require("mongoose");
const howtojoin = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  benefits: {
    type: Array,
    trim: true,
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
module.exports = mongoose.model("joins", howtojoin);
