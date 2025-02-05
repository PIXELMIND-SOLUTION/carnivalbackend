// importing models
const Category = require("../../model/category");
const { DateTime } = require("luxon");

// add category
exports.addcategory = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const categoryObj = new Category({
      name: req.body.name,
      image: req.file ? req.file.path : "",
      description: req.body.description,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });
    const saveCategory = await categoryObj.save();

    if (saveCategory) {
      res
        .status(200)
        .json({ success: true, message: "Category has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all categorys
exports.getAllcategorys = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }

    console.log(condition);
    const categorys = await Category.find(condition).sort({
      logCreatedDate: -1,
    });
    if (categorys) {
      res.status(200).json({
        success: true,
        message: "Categories's have been retrived successfully ",
        categorys: categorys,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Something went wrong" });
  }
};

// edit category
exports.editcategory = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const category = await Category.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          description: req.body.description,
          image: req.file ? req.file.path : console.log("No Img"),
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (category) {
      res.status(200).json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Something went wrong" });
  }
};

// delete category
exports.deleteCategory = async function (req, res) {
  try {
    const category = await Category.findOneAndDelete({ _id: req.params.id });
    if (category) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Something went wrong" });
  }
};

// get category by id
exports.getcategoryByid = async function (req, res) {
  try {
    const data = await Category.findOne({ _id: req.body._id });

    if (data) {
      res.status(200).json({
        success: true,
        message: "Category details has been retrived",
        data: data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Category details could not be retrived",
        data: data,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
