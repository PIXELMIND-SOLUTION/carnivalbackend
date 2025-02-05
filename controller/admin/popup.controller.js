// importing models
const popupModel = require("../../model/popup");
const { DateTime } = require("luxon");

// get popup
exports.getpopup = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const popup = await popupModel.findOne({});

    if (popup === null) {
      const popupObj = new popupModel({
        image: "",
        title: "",
        description: "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      const savepopup = await popupObj.save();
      if (savepopup) {
        return res.status(200).json({
          success: true,
          message: "Contatcus data has been retrived successfully",
          popup: savepopup ?? {},
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "popup data has been retrived successfully",
        popup: popup ?? {},
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//edit popup
exports.editpopupimage = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const Upcontactus = await popupModel.updateOne(
      {},
      {
        $set: {
          image: req.file ? req.file.path : console.log("No Img"),
          popupBoolean: req.body.popupBoolean,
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
