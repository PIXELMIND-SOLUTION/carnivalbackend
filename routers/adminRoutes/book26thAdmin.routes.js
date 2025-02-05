const express = require("express");
const newbookingAdminRoutes = express.Router();

//As per the website flow
// controller
const newbookgAdminController = require("../../controller/admin/booking26Admin.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

newbookingAdminRoutes.post(
  "/addbooking",
  verifyAdminToken,
  newbookgAdminController.addbooking
);

//update for occassions
newbookingAdminRoutes.post(
  "/new/updateocasion",
  verifyAdminToken,
  newbookgAdminController.updatebookingforoccasion
);

//update cakses
newbookingAdminRoutes.post(
  "/new/updatecakes",
  verifyAdminToken,
  newbookgAdminController.updatebookingcakes
);

//update addons
newbookingAdminRoutes.post(
  "/new/updateaddons",
  verifyAdminToken,
  newbookgAdminController.updatebookingforaddons
);

//update payemnt for booking
newbookingAdminRoutes.post(
  "/new/updatebookingforPayment",
  verifyAdminToken,
  newbookgAdminController.updatebookingforPayment
);

//update plan if in case it is combo
newbookingAdminRoutes.post(
  "/new/updatecombo",
  verifyAdminToken,
  newbookgAdminController.updatebookingforcombo
);

module.exports = newbookingAdminRoutes;
