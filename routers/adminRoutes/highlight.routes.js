const express = require("express");
const highlightRoutes = express.Router();

// controller
const hightlightController = require("../../controller/admin/highlight.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_highlightImg } = require("../../middleware/uploadImage");

// get hightlight
highlightRoutes.post(
  "/gethightlight",
  verifyAdminToken,
  upload_highlightImg.none(),
  hightlightController.gethighlight
);

// edit hightlight
highlightRoutes.put(
  "/edithightlight",
  verifyAdminToken,
  upload_highlightImg.single("image"),
  hightlightController.edithightlight
);

module.exports = highlightRoutes;
