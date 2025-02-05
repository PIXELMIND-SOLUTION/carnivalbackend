const mongoose = require("mongoose");
const theatre = new mongoose.Schema({
  theatreId: {
    type: String,
  },
  name: {
    type: String,
    trim: true,
  },
  // image: {
  //   type: Array,
  //   default: "",
  // },
  image: {
    type: String,
    default: "",
  },
  price: {
    type: Number,
    trim: true,
    default: "",
  },
  offerPrice: {
    type: Number,
    trim: true,
    default: "",
  },

  maxPeople: {
    type: Number,
    default: "",
  },
  description: {
    type: String,
    trim: true,
    default: "",
  },
  features: {
    type: Array,
  },
  extraPerson: {
    type: String,
    enum: ["Yes", "No"],
    default: "No",
  },
  extraPersonprice: {
    type: Number,
    default: 0,
  },
  batchType: {
    type: String,
    trim: true,
  },
  link: {
    type: String,
  },
  maxSeating: {
    type: String,
  },
  oneandhalfslotPrice: {
    type: Number,
    default: 0,
  },
  onehalfanhourExtraPersonPrice: {
    type: Number,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  video: {
    type: String,
  },
  isvedio: {
    type: String,
    enum: ["Yes", "No"],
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
module.exports = mongoose.model("theatres", theatre);
