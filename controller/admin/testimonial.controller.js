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
      image: req.files?.image ? req.files.image[0].path : "",
      profileImage: req.files?.profileImage ? req.files.profileImage[0].path : "", // File upload
      video: req.files?.video ? req.files.video[0].path : "",
      videoId: req.body.videoId,
      role: req.body.role || "user",
      rating: req.body.rating,
      description: req.body.description,
      occasion: req.body.occasion || "",
      location: req.body.location || "",
      websiteFor: req.body.websiteFor || "carnivalcastle",
      type: req.body.type,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveTestimoni = await testimoniObj.save();

    if (saveTestimoni) {
      res.status(200).json({
        success: true,
        message: "Testimonial has been added",
        data: saveTestimoni,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Bad request",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
      error: err.message,
    });
  }
};



// getall testimonials
exports.getalltestimonials = async function (req, res) {
  try {
    let condition = {};
    const { searchQuery = "", websiteFor } = req.query;

    // 🔍 Search filter
    if (searchQuery.trim() !== "") {
      const regex = new RegExp(searchQuery, "i");
      condition.$or = [{ name: regex }];
    }

    // 🌐 Website filter (optional)
    if (websiteFor && websiteFor.trim() !== "") {
      condition.websiteFor = websiteFor.trim();
    }

    console.log("Applied Condition:", condition);

    const testimoni = await Testimoni.find(condition).sort({
      logCreatedDate: -1,
    });

    if (testimoni) {
      return res.status(200).json({
        success: true,
        message: "Testimonial details retrieved successfully",
        testimoni,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No testimonials found",
      });
    }
  } catch (err) {
    console.error("Error in getalltestimonials:", err);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
      error: err.message,
    });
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
          rating: req.body.rating,
          description: req.body.description,
          type: req.body.type,
          websiteFor: req.body.websiteFor || "main",
          videoId: req.body.videoId, // videoId field added
          status: req.body.status,
          image: req.files?.image
            ? req.files.image[0].path
            : undefined,
          video: req.files?.video
            ? req.files.video[0].path
            : undefined,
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
