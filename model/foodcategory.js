const mongoose = require("mongoose");
const foodcategories = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    unique: true,
    index: true,
  },
  image: {
    type: String,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  adminName: {
    type: String,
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
module.exports = mongoose.model("foodcategories", foodcategories);
