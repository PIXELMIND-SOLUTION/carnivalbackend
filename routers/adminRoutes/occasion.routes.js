const express = require("express");
const occasionRoutes = express.Router();

// controller
const occasioncontroller = require("../../controller/admin/occassion.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_occasionImg } = require("../../middleware/uploadImage");

// routes
// add occasion
occasionRoutes.post(
  "/addoccasion",
  verifyAdminToken,
  upload_occasionImg.single("image"),
  occasioncontroller.addoccasion
);

// getall home sliders
occasionRoutes.post(
  "/getalloccasions",
  verifyAdminToken,
  upload_occasionImg.none(),
  occasioncontroller.getAlloccasions
);

// edit occasion
occasionRoutes.put(
  "/editoccasion/:id",
  verifyAdminToken,
  upload_occasionImg.single("image"),
  occasioncontroller.editoccasion
);

// delete home slider
occasionRoutes.delete(
  "/deleteoccasion/:id",
  verifyAdminToken,
  upload_occasionImg.none(),
  occasioncontroller.deleteoccasion
);

module.exports = occasionRoutes;
