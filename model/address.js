const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  addressId: {
    type: String,
    unique: true,
  },
  name: {
    type: String,
  },
  phone: {
    type: String,
  },
  addressLine1: {
    type: String,
  },
  addressLine2: {
    type: String,
  },
  city: {
    type: String,
  },
  state: {
    type: String,
  },
  postalCode: {
    type: String,
  },
  country: {
    type: String,
  },
  landmark: {
    type: String,
  },
  image: {
    type: String,
  },
  logCreatedDate: {
    type: String,
  },
  logModifiedDate: {
    type: String,
  },
});

const AddressModel = mongoose.model("Address", addressSchema);

module.exports = AddressModel;
