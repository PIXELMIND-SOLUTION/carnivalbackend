// importing models
const foodcategoryModel = require("../../model/foodcategory");
const Admin = require("../../model/admin");
const foodproductModel = require("../../model/foodProduct");
const { DateTime } = require("luxon");

//add the food product
exports.addfoodproduct = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    //admin
    const admin = await Admin.findOne({ _id: req.userId }, { _id: 1, name: 1 });

    //
    const foodproduct = await foodproductModel.findOne({ name: req.body.name });
    if (foodproduct) {
      res.status(400).json({
        success: false,
        message: "The sub category name already exists",
      });
    }
    const category = await foodcategoryModel.findOne(
      { _id: req.body.categoryId },
      { name: 1 }
    );

    const subCategoryObj = new foodproductModel({
      categoryId: req.body.categoryId,
      categoryName: category ? category.name : "",
      name: req.body.name,
      image: req.file ? req.file.path : "",
      description: req.body.description,
      foodType: req.body.foodType,
      product: req.body.product,
      tax: req.body.tax,
      amount: req.body.amount,
      adminId: req.userId,
      adminName: admin.name,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });
    const savedSubCategory = await subCategoryObj.save();
    if (savedSubCategory) {
      res.status(200).json({
        success: true,
        message: "Added successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (error) {
    console.log(error);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//getAll food products
exports.getAllfoodproducts = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    // condition.type = req.body.type;
    console.log(condition);
    const foodproducts = await foodproductModel
      .find(condition)
      .sort({ logCreatedDate: -1 });
    if (foodproducts) {
      res.status(200).json({
        success: true,
        message: "Food products have been retrived successfully ",
        foodproducts: foodproducts,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// update SubCategory
exports.editfoodproduct = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const category = await foodcategoryModel.findOne(
      { _id: req.body.categoryId },
      { name: 1 }
    );

    const updateSubCategory = await foodproductModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          categoryId: req.body.categoryId,
          categoryName: category ? category.name : console.log("No Name"),
          name: req.body.name,
          image: req.file ? req.file.path : console.log("no media found"),
          description: req.body.description,
          foodType: req.body.foodType,
          product: req.body.product,
          tax: req.body.tax,
          amount: req.body.amount,
          status: req.body.status,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (updateSubCategory) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// Delete SubCategory
exports.deletefoodproduct = async function (req, res) {
  try {
    const subCategoryDeleted = await foodproductModel.findByIdAndDelete({
      _id: req.params.id,
    });
    if (subCategoryDeleted) {
      res.status(200).json({
        success: true,
        message: "Deleted successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Somthing went wrong" });
  }
};

exports.getfoodproductByid = async function (req, res) {
  try {
    const foodproductResult = await foodproductModel.findOne({
      _id: req.body.id,
    });
    if (foodproductResult) {
      res.status(200).json({
        success: true,
        message: "Fetched the sub category data successfully",
        foodproductResult,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Somthing went wrong" });
  }
};

//
// API FOR FOOD PRODUCTS GETBYID
exports.GETFOODPRODUCTSBYCATEGORYID = async function (req, res) {
  try {
    const foodcategory = await foodcategoryModel.findOne(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (!foodcategory) {
      return res.status(400).json({
        success: false,
        message: "No data found for the provided ID",
      });
    }

    const categoryId = req.body.id;

    const productArray = await foodproductModel.find(
      { categoryId },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    res.status(200).json({
      success: true,
      message: "Details have been retrieved successfully",
      foodcategory,
      foodproducts: productArray,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};
