const mongoose = require("mongoose");
const addon = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
  },
  quantity: {
    type: String,
    trim: true,
    default: "",
  },
  price: {
    type: Number,
  },
  type: {
    type: String,
    trim: true,
    default: "",
  },
  description: {
    type: String,
    trim: true,
    default: "",
  },

  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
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
module.exports = mongoose.model("addons", addon);
