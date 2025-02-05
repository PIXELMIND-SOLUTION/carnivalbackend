const express = require("express");
const stockadminRoutes = express.Router();

// controller
const stockcontroller = require("../../controller/admin/stockadmin.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// routes
// add service
stockadminRoutes.post("/addstock", verifyAdminToken, stockcontroller.addStock);

// getALL stockS
stockadminRoutes.post(
  "/getallstocks",
  verifyAdminToken,
  stockcontroller.getallstocks
);

// edit stock
stockadminRoutes.put(
  "/editstock/:id",
  verifyAdminToken,
  stockcontroller.editStockById
);

// delete stock
stockadminRoutes.delete(
  "/deletestock/:id",
  verifyAdminToken,
  stockcontroller.deleteStock
);

//get stockbyid
stockadminRoutes.post(
  "/getstockbyid",
  verifyAdminToken,
  stockcontroller.getStockById
);

//
stockadminRoutes.post(
  "/getcategorybyidstocks",
  verifyAdminToken,
  stockcontroller.getStocksByCatogoryId
);

//
stockadminRoutes.post(
  "/checkstockquantity/:id",
  verifyAdminToken,
  stockcontroller.checkStockQuantity
);

module.exports = stockadminRoutes;
