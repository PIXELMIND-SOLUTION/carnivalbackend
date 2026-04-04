const express = require("express");
const orderAdminRoutes = express.Router();

// controller
const orderController = require("../../controller/admin/orderAdmin.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// routes
// add order
orderAdminRoutes.post("/addorder", verifyAdminToken, orderController.addOrder);

orderAdminRoutes.delete('/deleteposproduct', orderController.deletePosProduct);
orderAdminRoutes.put('/editposproduct', orderController.editPosProduct);

// getall
orderAdminRoutes.post(
  "/getallorders",
  orderController.getAllorders
);

orderAdminRoutes.get(
  "/getallproductsales",
  orderController.getProductSalesReport
);

// get byid
orderAdminRoutes.post(
  "/getorderbyid",
  orderController.getOrderById
);



// get byid
orderAdminRoutes.post(
  "/getorderbybookingid",
  orderController.getOrderByBookingId
);

//EDIT ORDER
orderAdminRoutes.put(
  "/editorder/:id",
  orderController.editOrder
);

module.exports = orderAdminRoutes;
