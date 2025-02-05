const mongoose = require("mongoose");
const product = new mongoose.Schema({
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  categoryName: {
    type: String,
    trim: true,
  },
  occasionId: {
    type: Array,
  },
  // occasionId: [
  //   {
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'occasions', // Replace 'Occasion' with the actual name of your referenced model
  //   },
  // ],
  occasions: {
    type: Array,
    trim: true,
  },
  name: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
  },
  type: {
    type: String,
    enum: ["quantity", "grams"],
    trim: true,
  },
  price: {
    type: Number,
    trim: true,
  },
  quantity: {
    type: Number,
    default: 0,
  },
  description: {
    type: String,
    trim: true,
    default: "",
  },
  itemQuantity: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  isLed: {
    type: String,
    enum: ["Yes", "No"],
    default: "No",
  },
  cakeType: {
    type: String,
    enum: ["egg", "eggless"],
  },
  cakePremiumOrNormal: {
    type: String,
    eum: ["premium", "normal"],
  },
  dropdown: {
    type: Boolean,
    default: false,
  },
  increment: {
    type: Boolean,
    default: false,
  },

  ledPrice: {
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
module.exports = mongoose.model("products", product);
