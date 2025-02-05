// importing models
const Homeslider = require("../../model/homeSlider");
const { DateTime } = require("luxon");

// add homeslider
exports.addhomeslider = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const homesliderObj = new Homeslider({
      title: req.body.title,
      image: req.file ? req.file.path : "",
      description: req.body.description,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const homeSlider = await homesliderObj.save();
    if (homeSlider) {
      res
        .status(200)
        .json({ success: true, message: "Home slider has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all homesliders
exports.getAllhomesliders = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ title: regex }],
      };
    }
    console.log(condition);
    const homeSliders = await Homeslider.find(condition).sort({
      logCreatedDate: -1,
    });
    if (homeSliders) {
      res.status(200).json({
        success: true,
        message: "Home sliders have been retrived successfully",
        homeSliders: homeSliders,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit homeslider
exports.edithomeslider = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const homeslider = await Homeslider.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          title: req.body.title,
          image: req.file ? req.file.path : console.log("No Img"),
          description: req.body.description,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (homeslider) {
      res.status(200).json({
        success: true,
        message: "Homeslider has been edited successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete homeslider
exports.deletehomeslider = async function (req, res) {
  try {
    const homeslider = await Homeslider.findByIdAndDelete({
      _id: req.params.id,
    });
    if (homeslider) {
      res
        .status(200)
        .json({ success: true, message: "Homeslider has been deleted" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// gethomesliderbyid
exports.gethomesliderbyid = async function (req, res) {
  try {
    const homeslider = await Homeslider.findOne(
      { _id: req.body.id },
      { __v: 0, logCreatedDate: 0, logModifiedDate: 0 }
    );

    if (homeslider) {
      res.status(200).json({
        success: true,
        message: "Homeslider details has been retrived",
        homeslider,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
