const express = require("express");
const addressRoutes = express.Router();

// controller
const Address = require("../../controller/admin/address.controller")

// middleware
const { upload_addressImg } = require("../../middleware/uploadImage");


// routes
// add theatre
addressRoutes.post(
  "/add-address",
  upload_addressImg.fields([{ name: "image", maxCount: 1 }]),
  Address.addAddress
);



// add theatre
addressRoutes.get(
  "/alladdress",
  Address.getAllAddresses
);


// add theatre
addressRoutes.put(
  "/update-address/:addressId",
  upload_addressImg.fields([{ name: "image", maxCount: 1 }]),  // ✅ same as add route
  Address.updateAddress
);



// add theatre
addressRoutes.delete(
  "/delete-address/:addressId",
  Address.deleteAddress
);

module.exports = addressRoutes;
