const express = require("express");
const homesliderRoutes = express.Router();

// controller
const homeSlidercontroller = require("../../controller/admin/homeslider.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_homesliderImg } = require("../../middleware/uploadImage");

// routes
// add homeslider
homesliderRoutes.post(
  "/addhomeslider",
  verifyAdminToken,
  upload_homesliderImg.single("image"),
  homeSlidercontroller.addhomeslider
);

// getall home sliders
homesliderRoutes.post(
  "/getallhomesliders",
  verifyAdminToken,
  upload_homesliderImg.none(),
  homeSlidercontroller.getAllhomesliders
);

// edit homeslider
homesliderRoutes.put(
  "/edithomeslider/:id",
  verifyAdminToken,
  upload_homesliderImg.single("image"),
  homeSlidercontroller.edithomeslider
);

// delete home slider
homesliderRoutes.delete(
  "/deletehomeslider/:id",
  verifyAdminToken,
  upload_homesliderImg.none(),
  homeSlidercontroller.deletehomeslider
);

// gethomesliderbyid
homesliderRoutes.post(
  "/gethomesliderbyid",
  verifyAdminToken,
  upload_homesliderImg.none(),
  homeSlidercontroller.gethomesliderbyid
);
module.exports = homesliderRoutes;
