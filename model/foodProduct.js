const mongoose = require("mongoose");
const foodproducts = new mongoose.Schema({
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  categoryName: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    trim: true,
    unique: true,
    index: true,
  },
  image: {
    type: String,
  },
  description: {
    type: String,
    trim: true,
  },
  foodType: {
    type: String,
    enum: ["Veg", "Non-veg"],
  },
  product: {
    type: Number,
    trim: true,
    default: 1,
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
  tax: {
    type: String,
    trim: true,
  },
  amount: {
    type: String,
    trim: true,
    default: "",
  },
  quantity: {
    type: Number,
    default: 0,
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
module.exports = mongoose.model("foodproducts", foodproducts);
