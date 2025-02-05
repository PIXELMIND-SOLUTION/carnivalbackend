const mongoose = require("mongoose");

const slot = new mongoose.Schema({
  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  theatreName: {
    type: String,
    trim: true,
  },
  slotObjectId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  slotId: {
    type: mongoose.Schema.Types.ObjectId,
  },

  date: {
    type: String,
  },
  fromtime: {
    type: String,
    trim: true,
  },
  totime: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: false,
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
module.exports = mongoose.model("slotmanagements", slot);
