const express = require("express");
const foodcategoryRoutes = express.Router();

// controller
const foodcategoryController = require("../../controller/admin/foodcategory.controllere");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_foodcategory } = require("../../middleware/uploadImage");

// routes
// add category
foodcategoryRoutes.post(
  "/addcategory",
  verifyAdminToken,
  upload_foodcategory.single("image"),
  foodcategoryController.addCategory
);

// getall categorys
foodcategoryRoutes.post(
  "/getallcategorys",
  upload_foodcategory.none(),
  foodcategoryController.getallfooedcategories
);

// edit category
foodcategoryRoutes.put(
  "/editcategory/:id",
  upload_foodcategory.single("image"),
  foodcategoryController.editCategoryById
);

// delete category
foodcategoryRoutes.delete(
  "/deletecategory/:id",
  upload_foodcategory.none(),
  foodcategoryController.deletecategory
);

// get categoryByid
foodcategoryRoutes.post(
  "/getcategorybyid",
  upload_foodcategory.none(),
  foodcategoryController.getCategoryById
);

// get categoryByid
foodcategoryRoutes.post(
  "/getactiveandinactivecategories",
  upload_foodcategory.none(),
  foodcategoryController.getActiveandInactiveCategorys
);

// get categoryByid
foodcategoryRoutes.put(
  "/updatecategorystatus/:id",
  upload_foodcategory.none(),
  foodcategoryController.updatecategorystatus
);

module.exports = foodcategoryRoutes;
