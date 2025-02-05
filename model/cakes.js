const mongoose = require("mongoose");
const cake = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
  },
  quantity: {
    type: Number,
    trim: true,
    default: "",
  },
  price: {
    type: Number,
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
module.exports = mongoose.model("cakes", cake);
