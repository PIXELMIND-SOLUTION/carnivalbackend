const mongoose = require("mongoose");
const latestinfo = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  fromDate: {
    type: String,
    trim: true,
  },
  toDate: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  count: {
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
module.exports = mongoose.model("latestinfo", latestinfo);
