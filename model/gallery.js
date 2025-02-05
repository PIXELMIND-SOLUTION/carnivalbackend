const mongoose = require("mongoose");
const gallery = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    default: "",
  },
  image: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    trim: true,
    enum: ["Yes", "No"],
  },
  youtubeLink: {
    type: String,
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
module.exports = mongoose.model("gallerys", gallery);
