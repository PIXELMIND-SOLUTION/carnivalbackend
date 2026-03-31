// importing models
const popupModel = require("../../model/popup");
const { DateTime } = require("luxon");

exports.getpopup = async function (req, res) {
  try {
    const popups = await popupModel.find({}).sort({ createdAt: -1 }); // सभी popups fetch करें

    return res.status(200).json({
      success: true,
      message: "Popup data has been retrieved successfully",
      popups: popups, // array of all popups
      count: popups.length
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

exports.editpopupimage = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const Upcontactus = await popupModel.updateOne(
      {}, // agar specific id hai to replace {} with { _id: req.body.id }
      {
        $set: {
          image: req.file ? req.file.path : undefined, // undefined won't overwrite
          popupBoolean: req.body.popupBoolean,
          logModifiedDate: logDate,
          type: req.body.type || "Carnivalcastle", // type field update with default
        },
      },
      {
        new: true,
      }
    );

    if (Upcontactus) {
      return res
        .status(200)
        .json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// Create Popup Image
// Create Popup Image
exports.createpopupimage = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const newPopup = new popupModel({
      image: req.file ? req.file.path : null,
      popupBoolean: req.body.popupBoolean || false,
      modalEnabled: req.body.modalEnabled || false,  // Add this line
      title: req.body.title || "",                  // Add this line
      description: req.body.description || "",      // Add this line
      logModifiedDate: logDate,
      type: req.body.type || undefined,            // undefined will trigger schema default
    });

    const savedPopup = await newPopup.save();

    if (savedPopup) {
      return res.status(201).json({
        success: true,
        message: "Popup created successfully",
        data: savedPopup,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};
//edit popup keys
exports.editpopupkeys = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const Upcontactus = await popupModel.updateOne(
      {},
      {
        $set: {
          title: req.body.title,
          description: req.body.description,
          modalEnabled: req.body.modalEnabled,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (Upcontactus) {
      return res
        .status(200)
        .json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};




exports.deletepopupimage = async function (req, res) {
  try {
    const popupId = req.params.id; // URL se id le rahe hain

    if (!popupId) {
      return res.status(400).json({
        success: false,
        message: "Popup ID is required",
      });
    }

    const deletedPopup = await popupModel.findByIdAndDelete(popupId);

    if (deletedPopup) {
      return res.status(200).json({
        success: true,
        message: "Popup deleted successfully",
        data: deletedPopup,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "Popup not found",
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};



exports.getpopupimage = async function (req, res) {
  try {
    const typeQuery = req.query.type; // URL query se type

    if (!typeQuery) {
      return res.status(400).json({
        success: false,
        message: "Type query parameter is required",
      });
    }

    const popupData = await popupModel.find({ type: typeQuery });

    if (popupData && popupData.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Popups fetched successfully",
        data: popupData,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No popups found for this type",
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};
