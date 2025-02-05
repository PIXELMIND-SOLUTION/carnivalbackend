const express = require("express");
const categoryRoutes = express.Router();

// controller
const categoryController = require("../../controller/admin/category.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_categoryImg } = require("../../middleware/uploadImage");

// routes
// add category
categoryRoutes.post(
  "/addcategory",
  verifyAdminToken,
  upload_categoryImg.single("image"),
  categoryController.addcategory
);

// getall categorys
categoryRoutes.post(
  "/getallcategorys",
  verifyAdminToken,
  verifyAdminToken,
  upload_categoryImg.none(),
  categoryController.getAllcategorys
);

// edit category
categoryRoutes.put(
  "/editcategory/:id",
  verifyAdminToken,
  verifyAdminToken,
  upload_categoryImg.single("image"),
  categoryController.editcategory
);

// delete category
categoryRoutes.delete(
  "/deletecategory/:id",
  verifyAdminToken,
  verifyAdminToken,
  upload_categoryImg.none(),
  categoryController.deleteCategory
);

// get categoryByid
categoryRoutes.post(
  "/getcategorybyid",
  verifyAdminToken,
  upload_categoryImg.none(),
  categoryController.getcategoryByid
);

module.exports = categoryRoutes;
