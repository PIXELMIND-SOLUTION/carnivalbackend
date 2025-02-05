const mongoose = require("mongoose");
const cartroduct = new mongoose.Schema({
  userId: {
    type: String,
  },
  cartId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  occasionId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  occasionName: {
    type: String,
  },
  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  theatreName: {
    type: String,
  },
  planId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  planName: {
    type: String,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "products", // Reference to product model
  },
  productName: {
    type: String,
  },
  productPrice: {
    type: Number,
  },
  productQuantity: {
    type: Number,
  },
  isBooked: {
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
module.exports = mongoose.model("cartproducts", cartroduct);
// products: [
//     {
//       productId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "products", // Reference to product model
//       },
//       productName: {
//         type: String,
//       },
//       productPrice: {
//         type: Number,
//       },
//       productQuantity: { type: Number },
//     },
//   ],
