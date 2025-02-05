// importing models
const contactusModel = require("../../model/contactus");
const { DateTime } = require("luxon");
const popupModel = require("../../model/popup");

// get contactus
exports.getcontactus = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const contactus = await contactusModel.findOne({});

    const popup = await popupModel.find({});

    if (contactus === null) {
      const contactusObj = new contactusModel({
        phone: "",
        address: "",
        email: "",
        map: "",
        facebook: "",
        twitter: "",
        instagram: "",
        whatsapp: "",
        linkedin: "",
        description: "",
        youtube: "",
        logo: "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      const savecontactus = await contactusObj.save();
      if (savecontactus) {
        return res.status(200).json({
          success: true,
          message: "Contatcus data has been retrived successfully",
          contactus: savecontactus ?? {},
          popup: popup ?? [],
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "Contactus data has been retrived successfully",
        contactus: contactus ?? {},
        popup: popup ?? [],
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// update contactus
exports.editcontactus = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const Upcontactus = await contactusModel.updateOne(
      {},
      {
        $set: {
          phone: req.body.phone,
          address: req.body.address,
          email: req.body.email,
          map: req.body.map,
          facebook: req.body.facebook,
          twitter: req.body.twitter,
          instagram: req.body.instagram,
          whatsapp: req.body.whatsapp,
          linkedin: req.body.linkedin,
          description: req.body.description,
          youtube: req.body.youtube,
          logo: req.file ? req.file.path : console.log("No Img"),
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
