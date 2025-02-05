const mongoose = require("mongoose");
const staff = new mongoose.Schema({
  name: {
    type: String,
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  departmentName: {
    type: String,
  },
  roleId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  roleName: {
    type: String,
  },
  phone: {
    type: String,
  },
  profilepic: {
    type: String,
  },
  password: {
    type: String,
  },
  email: {
    type: String,
  },
  address: {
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

module.exports = mongoose.model("staffs", staff);
