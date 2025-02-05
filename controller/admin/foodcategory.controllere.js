// importing models
const foodcategoryModel = require("../../model/foodcategory");
const Admin = require("../../model/admin");
const { DateTime } = require("luxon");

//add the Category
exports.addCategory = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // admin
    const admin = await Admin.findOne({ _id: req.userId }, { _id: 1, name: 1 });

    //foodcategory
    const category = await foodcategoryModel.findOne({ name: req.body.name });
    if (category) {
      return res
        .status(400)
        .json({ success: false, message: "The category name already exists" });
    }
    const categoryObj = new foodcategoryModel({
      name: req.body.name,
      image: req.file ? req.file.path : "",
      adminId: req.userId,
      adminName: admin ? admin.name : "",
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });
    const savedCategory = await categoryObj.save();
    if (savedCategory) {
      res.status(200).json({
        message: "Added successfully",
      });
    } else {
      res.status(400).json({ message: "Bad request" });
    }
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "Something went wrong" });
  }
};

// get all categories
exports.getallfooedcategories = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition.name = regex;
    }
    console.log(condition);

    const Foodcategories = await foodcategoryModel
      .find(condition)
      .sort({ logCreatedDate: -1 });

    res.status(200).json({
      succcess: true,
      message: "Food categories have been retrived successfully",
      Foodcategories: Foodcategories,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
  }
};

// update Category
exports.editCategoryById = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const updateCategory = await foodcategoryModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          image: req.file ? req.file.path : console.log("no media found"),
          status: req.body.status,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (updateCategory) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request." });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
  }
};

//   delete category
exports.deletecategory = async function (req, res) {
  try {
    const gallery = await foodcategoryModel.findOneAndDelete({
      _id: req.params.id,
    });
    if (gallery) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: "false", message: "Something went wrong" });
  }
};

// get Category by id
exports.getCategoryById = async function (req, res) {
  try {
    const result = await foodcategoryModel.findOne({ _id: req.body.id });
    if (result) {
      res.status(200).json({
        success: true,
        message: "Data have been retrived successfully.",
        result,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Somthing went wrong." });
  }
};

// get active Category
exports.getActiveandInactiveCategorys = async function (req, res) {
  try {
    const activeCategories = await foodcategoryModel
      .find(
        { status: "active" },
        { adminId: 0, adminName: 0, logCreatedDate: 0, logModifiedDate: 0 }
      )
      .sort({
        logModifiedDate: -1,
      });

    const inactiveCategories = await foodcategoryModel
      .find(
        { status: "inactive" },
        { adminId: 0, adminName: 0, logCreatedDate: 0, logModifiedDate: 0 }
      )
      .sort({
        logModifiedDate: -1,
      });

    return res.status(200).json({
      success: true,
      message: "Data retrived successfully",
      activeCategories,
      inactiveCategories,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: "Somthing went wrong." });
  }
};

//update category status
exports.updatecategorystatus = async function (req, res) {
  try {
    const reporter = await foodcategoryModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          status: req.body.status,
        },
      },
      {
        new: true,
      }
    );
    if (reporter) {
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
