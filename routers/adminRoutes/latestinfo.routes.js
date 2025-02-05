const express = require("express");
const latestinfoRoutes = express.Router();

// controller
const latestInfoController = require("../../controller/admin/latesInfo.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// get howTojoin
latestinfoRoutes.post(
  "/getlatestinfo",
  verifyAdminToken,
  latestInfoController.getlatestinfo
);

// edit howTojoin
latestinfoRoutes.put(
  "/editlatestinfo",
  verifyAdminToken,
  latestInfoController.editlatestInfo
);

module.exports = latestinfoRoutes;
