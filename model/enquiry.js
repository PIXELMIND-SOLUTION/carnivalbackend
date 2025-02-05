const mongoose = require("mongoose");
const enquiry = new mongoose.Schema({
  // theatrId: {
  //   type: mongoose.Schema.Types.ObjectId,
  // },

  name: {
    type: String,
    trim: true,
    required: true,
  },
  email: {
    type: String,
    trim: true,
    required: true,
  },
  mobileNumber: {
    type: String,
    trim: true,
    required: true,
  },
  description: {
    type: String,
    trim: true,
    required: true,
  },
  eventName: {
    type: String,
    trim: true,
    required: true,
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
module.exports = mongoose.model("enquiry", enquiry);
