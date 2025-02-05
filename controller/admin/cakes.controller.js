// importing models
const cakeModel = require("../../model/cakes");
const { DateTime } = require("luxon");

// add cake
exports.addcake = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const cakeObj = new cakeModel({
      name: req.body.name,
      quantity: req.body.quantity,
      price: req.body.price,
      image: req.file ? req.file.path : "",
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const savecake = await cakeObj.save();

    if (savecake) {
      res.status(200).json({
        success: true,
        message: "Cake has been added successfully",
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
exports.getAllcakes = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);

    const cakes = await cakeModel.find(condition).sort({ logCreatedDate: -1 });

    return res.status(200).json({
      success: true,
      message: "Cake's have been retrieved successfully ",
      cakes: cakes,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit cake
exports.editcake = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const coupon = await cakeModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          quantity: req.body.quantity,
          price: req.body.price,
          image: req.file ? req.file.path : console.log("No Img"),
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (coupon) {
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
exports.deletecake = async function (req, res) {
  try {
    const coupon = await cakeModel.findOneAndDelete({ _id: req.params.id });
    if (coupon) {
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
