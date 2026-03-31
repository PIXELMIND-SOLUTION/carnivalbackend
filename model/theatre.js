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
  image: [String], // ✅ support multiple image paths
  price: {
    type: Number,
    trim: true,
    default: "",
  },
   address: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Address",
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
   availableSlots: [
    {
      fromTime: { type: String, required: true },
      toTime: { type: String, },
      isBooked: { type: Boolean, default: false },
      isActive: { type: Boolean, default: true },
    }
  ],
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
   // ✅ NEW: Available Slots Array
  availableSlots: [{
    fromTime: {
      type: String,
    },
    toTime: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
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
