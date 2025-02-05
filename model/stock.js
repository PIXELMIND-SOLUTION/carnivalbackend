const mongoose = require("mongoose");

// Note: oldPrice is purchasePrice
const stock = new mongoose.Schema({
  purchaseDate: {
    type: String,
    trim: true,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    trim: true,
    index: true,
  },
  categoryName: {
    type: String,
  },
  subCategoryId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true,
    trim: true,
  },
  subCategoryName: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  quantity: {
    type: Number,
    default: 0,
  },
  tax: {
    type: Number,
    trim: true,
  },
  purchaseAmount: {
    type: Number,
    trim: true,
  },
  price: {
    type: Number,
    trim: true,
  },
  totalPrice: {
    type: Number,
    trim: true,
  },
  status: {
    type: Boolean,
    enum: [true, false],
    default: true,
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    trim: true,
  },
  adminName: {
    type: String,
    trim: true,
  },
  finalQuantity: {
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

module.exports = mongoose.model("Stock", stock);
