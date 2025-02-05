const express = require("express");
const popupRoutes = express.Router();

// controller
const popupcontroller = require("../../controller/admin/popup.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_popup } = require("../../middleware/uploadImage");

popupRoutes.post(
  "/getpopup",
  verifyAdminToken,
  upload_popup.none(),
  popupcontroller.getpopup
);

popupRoutes.put(
  "/editpopupimage",
  verifyAdminToken,
  upload_popup.single("image"),
  popupcontroller.editpopupimage
);

popupRoutes.put(
  "/editpopupkeys",
  verifyAdminToken,
  upload_popup.none(),
  popupcontroller.editpopupkeys
);

module.exports = popupRoutes;
