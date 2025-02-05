// importing models
const addonModel = require("../../model/addons");
const { DateTime } = require("luxon");

// add cake
exports.addADDON = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const addonObj = new addonModel({
      name: req.body.name,
      quantity: req.body.quantity,
      price: req.body.price,
      image: req.file ? req.file.path : "",
      type: req.body.type,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveaddon = await addonObj.save();

    if (saveaddon) {
      res.status(200).json({
        success: true,
        message: "Addon has been added successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all cakes
exports.getAlladdons = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);

    const addons = await addonModel
      .find(condition)
      .sort({ logCreatedDate: -1 });

    return res.status(200).json({
      success: true,
      message: "Addon's have been retrieved successfully ",
      addons: addons,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit cake
exports.editaddon = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const addon = await addonModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          quantity: req.body.quantity,
          price: req.body.price,
          image: req.file ? req.file.path : console.log("No Img"),
          type: req.body.type,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (addon) {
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

// delete coupon
exports.deleteaddon = async function (req, res) {
  try {
    const addon = await addonModel.findOneAndDelete({ _id: req.params.id });
    if (addon) {
      return res
        .status(200)
        .json({ success: true, message: "Deleted successfully" });
    } else {
      return res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: "false", message: "Something went wrong" });
  }
};
