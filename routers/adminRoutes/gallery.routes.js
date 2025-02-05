const express = require("express");
const galleryRoutes = express.Router();

// controller
const gallerycontroller = require("../../controller/admin/gallery.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_gallery } = require("../../middleware/uploadImage");

// routes
// add gallery
galleryRoutes.post(
  "/addgallery",
  verifyAdminToken,
  upload_gallery.single("image"),
  gallerycontroller.addgallery
);

// getALL galleryS
galleryRoutes.post(
  "/getallgallerys",
  verifyAdminToken,
  upload_gallery.none(),
  gallerycontroller.getAllgallerys
);

// edit gallery
galleryRoutes.put(
  "/editgallery/:id",
  verifyAdminToken,
  upload_gallery.single("image"),
  gallerycontroller.editgallery
);

// delete gallery
galleryRoutes.delete(
  "/deletegallery/:id",
  verifyAdminToken,
  upload_gallery.none(),
  gallerycontroller.deletegallery
);

module.exports = galleryRoutes;
