const express = require("express");
const foodproductRoutes = express.Router();

// controller
const foodproductController = require("../../controller/admin/foodproduct.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_foodproduct } = require("../../middleware/uploadImage");

// routes
// add category
foodproductRoutes.post(
  "/addfoodproduct",
  verifyAdminToken,
  upload_foodproduct.single("image"),
  foodproductController.addfoodproduct
);

// getall categorys
foodproductRoutes.post(
  "/getallfoodproduct",
  verifyAdminToken,
  verifyAdminToken,
  upload_foodproduct.none(),
  foodproductController.getAllfoodproducts
);

// edit category
foodproductRoutes.put(
  "/editfoodproduct/:id",
  verifyAdminToken,
  verifyAdminToken,
  upload_foodproduct.single("image"),
  foodproductController.editfoodproduct
);

// delete category
foodproductRoutes.delete(
  "/deletefoodproduct/:id",
  verifyAdminToken,
  verifyAdminToken,
  upload_foodproduct.none(),
  foodproductController.deletefoodproduct
);

// get categoryByid
foodproductRoutes.post(
  "/getfoodproductbyid",
  verifyAdminToken,
  upload_foodproduct.none(),
  foodproductController.getfoodproductByid
);

//get food products by categoryid
foodproductRoutes.post(
  "/category/foodproducts",
  verifyAdminToken,
  upload_foodproduct.none(),
  foodproductController.GETFOODPRODUCTSBYCATEGORYID
);

module.exports = foodproductRoutes;
