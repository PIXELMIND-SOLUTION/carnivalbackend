const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
  },
  profileImage: {          // New field added
    type: String,
  },
  video: {
    type: String,
  },
  videoId: {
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
  occasion: {              // New field added
    type: String,
    trim: true,
  },
  location: {              // New field added
    type: String,
    trim: true,
  },
  role: {
    type: String,
    default: "user",
  },
  type: {
    type: String,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  websiteFor: {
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

module.exports = mongoose.model("testimonials", testimonialSchema);
