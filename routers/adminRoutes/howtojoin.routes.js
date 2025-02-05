const express = require("express");
const howtojoinRoutes = express.Router();

// controller
const howTojoinController = require("../../controller/admin/howtojoin.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// get howTojoin
howtojoinRoutes.post(
  "/gethowtojoin",
  verifyAdminToken,
  howTojoinController.gethowtojoin
);

// edit howTojoin
howtojoinRoutes.put(
  "/edithowtojoin",
  verifyAdminToken,
  howTojoinController.edithowtojoin
);

module.exports = howtojoinRoutes;
