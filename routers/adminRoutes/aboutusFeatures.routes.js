const express = require("express");
const aboutusFeatureRoutes = express.Router();

// controller
const featurecontroller = require("../../controller/admin/aboutusFeature.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_aboutusFeatureImg } = require("../../middleware/uploadImage");

// routes
// add feature
aboutusFeatureRoutes.post(
  "/addfeature",
  verifyAdminToken,
  upload_aboutusFeatureImg.single("image"),
  featurecontroller.addfeature
);

// getALL featureS
aboutusFeatureRoutes.post(
  "/getallfeatures",
  verifyAdminToken,
  upload_aboutusFeatureImg.none(),
  featurecontroller.getallfeatures
);

// edit feature
aboutusFeatureRoutes.put(
  "/editfeature/:id",
  verifyAdminToken,
  upload_aboutusFeatureImg.single("image"),
  featurecontroller.editfeature
);

// delete feature
aboutusFeatureRoutes.delete(
  "/deletefeature/:id",
  verifyAdminToken,
  upload_aboutusFeatureImg.none(),
  featurecontroller.deletefeature
);

//get featurebyid
aboutusFeatureRoutes.post(
  "/getfeaturebyid",
  verifyAdminToken,
  upload_aboutusFeatureImg.none(),
  featurecontroller.getfeaturebyid
);
module.exports = aboutusFeatureRoutes;
