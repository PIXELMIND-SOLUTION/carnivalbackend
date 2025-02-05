// importing models
const aboutusFeatureModel = require("../../model/aboutusFeature");
const { DateTime } = require("luxon");

//add feature
exports.addfeature = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const featureObj = new aboutusFeatureModel({
      name: req.body.name,
      image: req.file ? req.file.path : "",
      description: req.body.description,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const savefeature = await featureObj.save();
    if (savefeature) {
      res
        .status(200)
        .json({ success: true, message: "Feature has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getall features
exports.getallfeatures = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);

    const features = await aboutusFeatureModel.find(condition).sort({
      logCreatedDate: -1,
    });

    if (features) {
      res.status(200).json({
        success: true,
        message: "Feature's details have been retrived successfully",
        features: features,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit feature
exports.editfeature = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const feature = await aboutusFeatureModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          image: req.file ? req.file.path : console.log("No Img"),
          description: req.body.description,
          status: req.body.status,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (feature) {
      res.status(200).json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete feature
exports.deletefeature = async function (req, res) {
  try {
    const feature = await aboutusFeatureModel.findByIdAndDelete({
      _id: req.params.id,
    });

    if (feature) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getbyid
exports.getfeaturebyid = async function (req, res) {
  try {
    const feature = await aboutusFeatureModel.findOne(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (feature) {
      res.status(200).json({
        success: true,
        message: "Feature's details have been retrived successfully",
        feature,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
