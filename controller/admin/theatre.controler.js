// importing models
const theatreModel = require("../../model/theatre");
const { DateTime } = require("luxon");
const slotModel = require("../../model/slots");

exports.addtheatre = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    console.log("Files received:", req.files);
    console.log("Body received:", req.body);

    // ✅ Image paths (normalize slashes)
    let imagePaths = [];
    if (req.files && req.files.image) {
      imagePaths = req.files.image.map(file => file.path.replace(/\\/g, "/"));
    }

    // ✅ Parse features safely
    let features = [];
    try {
      features = JSON.parse(req.body.features || "[]");
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON format for 'features'",
      });
    }

    // ✅ Parse availableSlots safely (🆕 added block)
    let availableSlots = [];
    try {
      availableSlots = JSON.parse(req.body.availableSlots || "[]");
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON format for 'availableSlots'",
      });
    }

    // ✅ Handle address field (ID or full object)
    let addressId = null;
    if (req.body.address) {
      if (typeof req.body.address === "string" && /^[a-f\d]{24}$/i.test(req.body.address)) {
        addressId = req.body.address;
      } else {
        try {
          const parsedAddress = JSON.parse(req.body.address);
          const newAddress = new AddressModel({
            ...parsedAddress,
            logCreatedDate: logDate,
            logModifiedDate: logDate,
          });
          const savedAddress = await newAddress.save();
          addressId = savedAddress._id;
        } catch (err) {
          return res.status(400).json({
            success: false,
            message: "Invalid JSON format for 'address'",
          });
        }
      }
    }

    // ✅ Generate unique theatreId
    const count = await theatreModel.countDocuments();
    const lastTheatre = await theatreModel.findOne().sort({ _id: -1 });
    const bookingNum = count > 0 ? (parseInt(lastTheatre.theatreId?.slice(5)) || 0) + 1 : 1;
    const theatreId = "EVNTT" + String(bookingNum).padStart(5, "0");

    // ✅ Save theatre
    const newTheatre = new theatreModel({
      theatreId,
      name: req.body.name,
      image: imagePaths,
      description: req.body.description,
      price: req.body.price,
      offerPrice: req.body.offerPrice,
      maxPeople: req.body.maxPeople,
      batchType: req.body.batchType,
      extraPerson: req.body.extraPerson,
      extraPersonprice: req.body.extraPersonprice,
      oneandhalfslotPrice: req.body.oneandhalfslotPrice,
      onehalfanhourExtraPersonPrice: req.body.onehalfanhourExtraPersonPrice,
      maxSeating: req.body.maxSeating,
      link: req.body.link,
      features,
      availableSlots, // 🆕 field added here
      address: addressId,
      status: "active",
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const result = await newTheatre.save();

    res.status(200).json({
      success: true,
      message: "Theatre has been added",
      data: result,
    });
  } catch (err) {
    console.error("Add Theatre Error:", err);
    res.status(500).json({
      success: false,
      message: "Server Error: Unable to add theatre",
    });
  }
};


exports.getAlltheatres = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");

    if (req.query.searchQuery && req.query.searchQuery.trim() !== "") {
      condition = { $or: [{ name: regex }] };
    }

    const theatres = await theatreModel
      .find(condition)
      .populate("address") // ← This is key
      .sort({ logCreatedDate: -1 });

    res.status(200).json({
      success: true,
      message: "Theatres retrieved successfully",
      theatres: theatres,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};



//   edit theatre
exports.edittheatre = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    console.log("Files received:", req.files);
    console.log("Body received:", req.body);

    // ✅ Handle images array
    let imagePaths = [];
    if (req.files && req.files.image) {
      imagePaths = req.files.image.map(file => file.path.replace(/\\/g, "/"));
    }

    // ✅ Parse features safely
    let features = [];
    try {
      features = JSON.parse(req.body.features || "[]");
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON format for 'features'",
      });
    }

    // ✅ Handle address field (ID or full object)
    let addressId = null;

    if (req.body.address) {
      if (typeof req.body.address === "string" && /^[a-f\d]{24}$/i.test(req.body.address)) {
        addressId = req.body.address;
      } else {
        try {
          const parsedAddress = typeof req.body.address === "string" ? JSON.parse(req.body.address) : req.body.address;

          if (parsedAddress._id) {
            await AddressModel.findByIdAndUpdate(parsedAddress._id, {
              ...parsedAddress,
              logModifiedDate: logDate,
            });
            addressId = parsedAddress._id;
          } else {
            const newAddress = new AddressModel({
              ...parsedAddress,
              logCreatedDate: logDate,
              logModifiedDate: logDate,
            });
            const savedAddress = await newAddress.save();
            addressId = savedAddress._id;
          }
        } catch (err) {
          return res.status(400).json({
            success: false,
            message: "Invalid JSON format for 'address'",
          });
        }
      }
    }

    // Prepare update object
    const updateObj = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      offerPrice: req.body.offerPrice,
      maxPeople: req.body.maxPeople,
      features: features.length === 0 ? [] : features,
      batchType: req.body.batchType,
      extraPersonprice: req.body.extraPersonprice,
      extraPerson: req.body.extraPerson,
      link: req.body.link,
      maxSeating: req.body.maxSeating,
      oneandhalfslotPrice: req.body.oneandhalfslotPrice,
      onehalfanhourExtraPersonPrice: req.body.onehalfanhourExtraPersonPrice,
      address: addressId,
      logModifiedDate: logDate,
    };

    // Update images only if new images are uploaded
    if (imagePaths.length > 0) {
      updateObj.image = imagePaths;
    }

    const theatre = await theatreModel.findByIdAndUpdate(
      req.params.id,
      { $set: updateObj },
      { new: true }
    );

    if (theatre) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
        theatre,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.error("Edit Theatre Error:", err);
    res.status(500).json({ success: false, message: "Server Error: Unable to update theatre" });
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
    ).populate("address"); // ← populate address here

    if (theatre) {
      res.status(200).json({
        success: true,
        message: "Theatre details have been retrieved successfully",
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


exports.updateTheatreAddress = async function (req, res) {
  try {
    const { theatreId } = req.params;  // Theatre ID from URL params
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    console.log("Request body:", req.body);
    console.log("Theatre _id from params:", theatreId);  // Log the _id value

    // ✅ Parse new address safely
    let addressId = null;
    if (req.body.address) {
      if (typeof req.body.address === "string" && /^[a-f\d]{24}$/i.test(req.body.address)) {
        // If the address is an ID (valid MongoDB ObjectId)
        addressId = req.body.address;
      } else {
        try {
          // If the address is an object, create a new address entry
          const parsedAddress = JSON.parse(req.body.address);
          const newAddress = new AddressModel({
            ...parsedAddress,
            logCreatedDate: logDate,
            logModifiedDate: logDate,
          });
          const savedAddress = await newAddress.save();
          addressId = savedAddress._id;
        } catch (err) {
          return res.status(400).json({
            success: false,
            message: "Invalid JSON format for 'address'",
          });
        }
      }
    }

    // ✅ Log the query and sanitize the theatreId (trim any extra spaces)
    console.log("Sanitized Theatre _id:", theatreId.trim());

    // ✅ Find the theatre by _id
    const theatre = await theatreModel.findById(theatreId.trim());  // Find by _id field now
    if (!theatre) {
      return res.status(404).json({
        success: false,
        message: "Theatre not found",
      });
    }

    // ✅ Update the theatre's address field
    theatre.address = addressId;
    theatre.logModifiedDate = logDate;  // Update modified date

    // ✅ Save the updated theatre
    const updatedTheatre = await theatre.save();

    res.status(200).json({
      success: true,
      message: "Theatre address has been updated successfully",
      data: updatedTheatre,
    });
  } catch (err) {
    console.error("Update Theatre Address Error:", err);
    res.status(500).json({
      success: false,
      message: "Server Error: Unable to update theatre address",
    });
  }
};
