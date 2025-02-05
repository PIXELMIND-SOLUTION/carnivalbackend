const express = require("express");
const offerRoutes = express.Router();

// controller
const offerController = require("../../controller/admin/offers.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// get offers
offerRoutes.post("/addoffer", verifyAdminToken, offerController.addoffer);

// getall offers
offerRoutes.post(
  "/getalloffers",
  verifyAdminToken,
  offerController.getAlloffers
);

//edit offer
offerRoutes.put("/editoffer/:id", verifyAdminToken, offerController.editoffer);

//delete offer
offerRoutes.delete("/deleteoffer/:id", verifyAdminToken, offerController.deleteoffer);

module.exports = offerRoutes;
