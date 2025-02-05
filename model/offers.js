const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  title: {
    type: String,
  },
  description: {
    type: String,
  },
  expiryDate: {
    type: String,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});
module.exports = mongoose.model("offers", schema);
