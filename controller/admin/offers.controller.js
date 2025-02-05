// importing models
const offersModel = require("../../model/offers");
const { DateTime } = require("luxon");

// add homeslider
exports.addoffer = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const offerObj = new offersModel({
      title: req.body.title,
      description: req.body.description,
      expiryDate: req.body.expiryDate,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const offer = await offerObj.save();
    if (offer) {
      res.status(200).json({ success: true, message: "Offer has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all offers
exports.getAlloffers = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ title: regex }],
      };
    }
    console.log(condition);
    const offers = await offersModel.find(condition).sort({
      logCreatedDate: -1,
    });
    if (offers) {
      res.status(200).json({
        success: true,
        message: "Offer's have been retrived successfully",
        offers: offers,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit offer
exports.editoffer = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const offer = await offersModel.findOneAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          title: req.body.title,
          description: req.body.description,
          expiryDate: req.body.expiryDate,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (offer) {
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

// delete offer
exports.deleteoffer = async function (req, res) {
  try {
    const offer = await offersModel.findByIdAndDelete({
      _id: req.params.id,
    });
    if (offer) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
