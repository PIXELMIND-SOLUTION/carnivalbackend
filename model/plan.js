const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  theatreName: {
    type: String,
  },
  occasionId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  occassionName: {
    type: String,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  categoryName: {
    type: String,
  },
  productIds: {
    type: Array,
  },
  productNames: {
    type: String,
  },
  name: {
    type: String,
  },
  price: {
    type: Number,
  },
  offerPrice: {
    type: Number,
  },
  oneandhalfslotPrice: {
    type: Number,
    default: 0,
  },
  image: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  benefits: {
    type: Array,
  },
  theatrePriceIncluded: {
    type: String,
    enum: ["Yes", "No"],
    default: "No",
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  noOfPersons: {
    type: Number,
    default: 0,
  },
  extraPersonPrice: {
    type: Number,
    default: 0,
  },
  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});
module.exports = mongoose.model("plans", schema);

// validity: {
//   type: Number,
// },
// categoryIds: [
//   {
//     type: mongoose.Schema.Types.ObjectId,
//   },
// ],
// categoryId: {
//   type: Array,
// },
