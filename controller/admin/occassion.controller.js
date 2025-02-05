// importing models
const occasionModel = require("../../model/occasion");
const { DateTime } = require("luxon");

// add homeslider
exports.addoccasion = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const occasionObj = new occasionModel({
      name: req.body.name,
      image: req.file ? req.file.path : "",
      description: req.body.description,
      price: req.body.price,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const occasion = await occasionObj.save();
    if (occasion) {
      res
        .status(200)
        .json({ success: true, message: "Occasion has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all occasions
exports.getAlloccasions = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);
    const occasions = await occasionModel.find(condition).sort({
      logCreatedDate: -1,
    });
    if (occasions) {
      res.status(200).json({
        success: true,
        message: "Occasion's have been retrived successfully",
        occasions: occasions,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit occasion
exports.editoccasion = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const occasion = await occasionModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          image: req.file ? req.file.path : console.log("No Img"),
          description: req.body.description,
          price: req.body.price,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (occasion) {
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

// delete occasion
exports.deleteoccasion = async function (req, res) {
  try {
    const occasion = await occasionModel.findByIdAndDelete({
      _id: req.params.id,
    });
    if (occasion) {
      res
        .status(200)
        .json({ success: true, message: "Occasion has been deleted" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get occasion byid
exports.getoccasionbyid = async function (req, res) {
  try {
    const occasiion = await occasionModel.find(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (occasiion) {
      res.status(200).json({
        success: true,
        message: "Occasiion details has been retrived sucessfully",
        occasiion,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
