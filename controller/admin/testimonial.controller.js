// importing models
const Testimoni = require("../../model/testimonial");
const { DateTime } = require("luxon");

// add testimoni
exports.addtestimoni = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const testimoniObj = new Testimoni({
      name: req.body.name,
      // image: req.file ? req.file.path : "",
      // video: req.file ? req.file.path : "",
      image: req.files.image ? req.files.image[0].path : console.log("No Img"),
      // video
      video: req.files.video ? req.files.video[0].path : console.log("No Img"),
      rating: req.body.rating,
      description: req.body.description,
      type: req.body.type,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveTestimoni = await testimoniObj.save();
    if (saveTestimoni) {
      res
        .status(200)
        .json({ success: true, message: "Testimonial has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getall testimonials
exports.getalltestimonials = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);

    const testimoni = await Testimoni.find(condition).sort({
      logCreatedDate: -1,
    });

    if (testimoni) {
      res.status(200).json({
        success: true,
        message: "Testimoni details have been retrived successfully",
        testimoni: testimoni,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit testimoni
exports.edittestimoni = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const testimoni = await Testimoni.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          //image: req.file ? req.file.path : console.log("No Img"),
          rating: req.body.rating,
          description: req.body.description,
          type: req.body.type,
          status: req.body.status,
          // video: req.file ? req.file.path : console.log("No Video"),

          image: req.files.image
            ? req.files.image[0].path
            : console.log("No Img"),
          // video
          video: req.files.video
            ? req.files.video[0].path
            : console.log("No Img"),
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (testimoni) {
      res.status(200).json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete testimoni
exports.deletetestimoni = async function (req, res) {
  try {
    const testimoni = await Testimoni.findByIdAndDelete({ _id: req.params.id });

    if (testimoni) {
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
exports.gettesimonibyid = async function (req, res) {
  try {
    const testimoni = await Testimoni.findOne(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (testimoni) {
      res.status(200).json({
        success: true,
        message: "Testimoni details have been retrived successfully",
        testimoni,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
