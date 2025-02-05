const mongoose = require("mongoose");
const aboutusFeature = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    default: "",
  },
  image: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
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
module.exports = mongoose.model("aboutusFeatures", aboutusFeature);
