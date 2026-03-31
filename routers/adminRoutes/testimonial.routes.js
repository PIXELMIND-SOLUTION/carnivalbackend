const express = require("express");
const testimonialRoutes = express.Router();

// controller
const Testimoni = require("../../controller/admin/testimonial.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_testimoniImg } = require("../../middleware/uploadImage");

// routes
// add testimoni
// testimonialRoutes.post(
//   "/addtestimonial",
//   verifyAdminToken,
//   upload_testimoniImg.single("image"),
//   Testimoni.addtestimoni
// );

testimonialRoutes.post(
  "/addtestimonial",
  // verifyAdminToken, // Uncomment if needed
  upload_testimoniImg.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
    { name: "profileImage", maxCount: 1 }, // Added profileImage upload
  ]),
  Testimoni.addtestimoni
);

//getall testimonis
testimonialRoutes.post(
  "/getalltestimoni",
  //verifyAdminToken,
  upload_testimoniImg.none(),
  Testimoni.getalltestimonials
);

// edit testimoni
testimonialRoutes.put(
  "/edittestimoni/:id",
  verifyAdminToken,
  // upload_testimoniImg.single("image"),
  upload_testimoniImg.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  Testimoni.edittestimoni
);

// delete testimoni
testimonialRoutes.delete(
  "/deletetestimoni/:id",
  verifyAdminToken,
  upload_testimoniImg.none(),
  Testimoni.deletetestimoni
);

//GET TESTIMONI BYID
testimonialRoutes.post(
  "/gettestimonibyid",
  verifyAdminToken,
  upload_testimoniImg.none(),
  Testimoni.gettesimonibyid
);

module.exports = testimonialRoutes;
