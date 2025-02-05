const express = require("express");
const plansRoutes = express.Router();

// controller
const planscontroller = require("../../controller/admin/plan.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_planImg } = require("../../middleware/uploadImage");

plansRoutes.post(
  "/addplan",
  verifyAdminToken,
  upload_planImg.single("image"),
  planscontroller.addplan
);

plansRoutes.post(
  "/getallplans",
  verifyAdminToken,
  upload_planImg.none(),
  planscontroller.getAllplans
);

plansRoutes.put(
  "/editplan/:id",
  verifyAdminToken,
  upload_planImg.single("image"),
  planscontroller.editplan
);

plansRoutes.delete(
  "/deleteplan/:id",
  verifyAdminToken,
  upload_planImg.none(),
  planscontroller.deleteplan
);

// get plan byid
plansRoutes.post(
  "/getplanbyid",
  verifyAdminToken,
  upload_planImg.none(),
  planscontroller.getplanbyid
);
module.exports = plansRoutes;
