// importing models
const theatreModel = require("../../model/theatre");
const { DateTime } = require("luxon");
const slotModel = require("../../model/slots");

// add homeslider
exports.addtheatre = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    console.log(req.files);
    console.log(req.body);
    // image for multiple purpose
    // let imageArray = [];
    // const uploadFiles = req.files && req.files.image ? req.files.image : [];
    // uploadFiles.map((item) => {
    //   imageArray.push(item.path);
    // });

    // // Handle video uploads
    // let videoArray = [];
    // const uploadVideoFiles =
    //   req.files && req.files.video ? req.files.video : [];
    // uploadVideoFiles.map((item) => {
    //   videoArray.push(item.path);
    // });

    // Handle video upload
    let videoPath = "";
    const uploadVideoFile =
      req.files && req.files.video ? req.files.video[0] : null;
    if (uploadVideoFile) {
      videoPath = uploadVideoFile.path;
    }

    // Parse features from request body
    let features = [];
    try {
      features = JSON.parse(req.body.features);
    } catch (parseError) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid JSON format for features" });
    }

    // creating the theatreId:backend
    const count = await theatreModel.countDocuments();
    const data = await theatreModel.findOne().sort({ _id: -1 });
    const bookingNum =
      count > 0 ? (parseInt(data.theatreId.substring(5)) || 0) + 1 : 1;
    const cId = String(bookingNum).padStart(5, "0");
    const theatreId = "EVNTT" + cId;

    const theatreObj = new theatreModel({
      theatreId,
      name: req.body.name,
      image: req.files.image ? req.files.image[0].path : console.log("No Img"),
      // image: req.file ? req.file.path : "",
      // image: uploadFiles.length > 0 ? imageArray : console.log("No Img"),
      //
      // video: uploadFiles.length > 0 ? videoArray : console.log("No Img"),

      //video: req.files ? req.files.path : console.log("No Img"),
      video: videoPath,

      description: req.body.description,
      price: req.body.price,
      offerPrice: req.body.offerPrice,
      maxPeople: req.body.maxPeople,
      batchType: req.body.batchType,
      extraPersonprice: req.body.extraPersonprice,
      //   features: JSON.parse(req.body.features),
      extraPerson: req.body.extraPerson,
      features: features,
      link: req.body.link,
      maxSeating: req.body.maxSeating,
      oneandhalfslotPrice: req.body.oneandhalfslotPrice,
      onehalfanhourExtraPersonPrice: req.body.onehalfanhourExtraPersonPrice,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const theatre = await theatreObj.save();
    if (theatre) {
      res
        .status(200)
        .json({ success: true, message: "Theatre has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all theatres
exports.getAlltheatres = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);
    const theatres = await theatreModel.find(condition).sort({
      logCreatedDate: -1,
    });
    if (theatres) {
      res.status(200).json({
        success: true,
        message: "Theatres have been retrived successfully",
        theatres: theatres,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//   edit theatre
exports.edittheatre = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    console.log(req.files);
    console.log(req.body);

    // image for multiple purpose
    // let imageArray = [];
    // const uploadFiles = req.files && req.files.image ? req.files.image : [];
    // uploadFiles.map((item) => {
    //   imageArray.push(item.path);
    // });

    // Handle video upload
    let videoPath = "";
    const uploadVideoFile =
      req.files && req.files.video ? req.files.video[0] : null;
    if (uploadVideoFile) {
      videoPath = uploadVideoFile.path;
    }

    const theatre = await theatreModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          image: req.files.image
            ? req.files.image[0].path
            : console.log("No Img"),
          //  image: req.file ? req.file.path : console.log("No Img"),
          // image: uploadFiles.length > 0 ? imageArray : console.log("No Img"),

          // video: req.files ? req.files.path : console.log("No video"),

          video: videoPath,

          description: req.body.description,
          price: req.body.price,
          offerPrice: req.body.offerPrice,
          maxPeople: req.body.maxPeople,
          // features: JSON.parse(req.body.features),
          features:
            Array.isArray(JSON.parse(req.body.features)) &&
            JSON.parse(req.body.features).length === 0
              ? ""
              : JSON.parse(req.body.features), // Check if it's an empty array
          batchType: req.body.batchType,
          extraPersonprice: req.body.extraPersonprice,
          extraPerson: req.body.extraPerson,
          link: req.body.link,
          maxSeating: req.body.maxSeating,
          oneandhalfslotPrice: req.body.oneandhalfslotPrice,
          onehalfanhourExtraPersonPrice: req.body.onehalfanhourExtraPersonPrice,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (theatre) {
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
// exports.delettheatre = async function (req, res) {
//   try {
//     const theatre = await theatreModel.findByIdAndDelete({
//       _id: req.params.id,
//     });
//     if (theatre) {
//       res
//         .status(200)
//         .json({ success: true, message: "Theatre has been deleted" });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };
exports.delettheatre = async function (req, res) {
  try {
    const theatre = await theatreModel.findByIdAndDelete({
      _id: req.params.id,
    });

    console.log("theatre------------------:", theatre); // Debugging statement

    if (theatre) {
      const deletedSlots = await slotModel.deleteMany({
        // chairId: chairId,
        theatreId: theatre._id,
      });
      console.log("Deleted Slots:", deletedSlots);

      res.status(200).json({
        success: true,
        message: "Theatre and associated slots successfully deleted",
      });
    } else {
      res.status(404).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getbyid
exports.getthearebyid = async function (req, res) {
  try {
    const theatre = await theatreModel.findOne(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (theatre) {
      res.status(200).json({
        success: true,
        message: "Theatre details have been retrived successfully",
        theatre,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
