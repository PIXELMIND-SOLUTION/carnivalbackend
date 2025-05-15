const express = require("express");
const productRoutes = express.Router();

// controller
const Product = require("../../controller/admin/product.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_productImg } = require("../../middleware/uploadImage");

// routes
// add product routes
productRoutes.post(
  "/addproduct",
  verifyAdminToken,
  upload_productImg.single("image"),
  Product.addproduct
);

// getall products
productRoutes.post(
  "/getallproducts",
  upload_productImg.none(),
  Product.getAllproducts
);


// getall products
productRoutes.post(
  "/getAllProductsWithDetails",
  Product.getAllproducts
);

// edit product
productRoutes.put(
  "/editproduct/:id",
  verifyAdminToken,
  upload_productImg.single("image"),
  Product.editproduct
);

// delete product
productRoutes.delete(
  "/deleteproduct/:id",
  verifyAdminToken,
  upload_productImg.none(),
  Product.deleteproduct
);

// getproductBYid
productRoutes.post(
  "/getproductbyid",
  verifyAdminToken,
  upload_productImg.none(),
  Product.getProductByid
);

//By passing the categoryId get the list of products under it
productRoutes.post(
  "/getcategorybyid/products",
  verifyAdminToken,
  upload_productImg.none(),
  Product.getPRODUCTBYID
);

module.exports = productRoutes;
