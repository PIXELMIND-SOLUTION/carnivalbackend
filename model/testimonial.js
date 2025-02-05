const mongoose = require("mongoose");
const testimonial = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
  },
  video: {
    type: String,
  },
  rating: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ["Yes", "No"],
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
module.exports = mongoose.model("testimonials", testimonial);
