const express = require("express");
const orderAdminRoutes = express.Router();

// controller
const orderController = require("../../controller/admin/orderAdmin.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// routes
// add order
orderAdminRoutes.post("/addorder", verifyAdminToken, orderController.addOrder);

// getall
orderAdminRoutes.post(
  "/getallorders",
  verifyAdminToken,
  orderController.getAllorders
);

// get byid
orderAdminRoutes.post(
  "/getorderbyid",
  verifyAdminToken,
  orderController.getOrderById
);

//EDIT ORDER
orderAdminRoutes.put(
  "/editorder/:id",
  verifyAdminToken,
  orderController.editOrder
);

module.exports = orderAdminRoutes;
