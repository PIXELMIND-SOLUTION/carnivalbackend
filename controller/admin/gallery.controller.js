// importing models
const galleryModel = require("../../model/gallery");
const { DateTime } = require("luxon");

//add gallery
exports.addgallery = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const faqObj = new galleryModel({
      title: req.body.title,
      image: req.file ? req.file.path : "",
      type: req.body.type,
      youtubeLink: req.body.youtubeLink,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveFaq = await faqObj.save();

    if (saveFaq) {
      res.status(200).json({ success: true, message: "Image has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//getAll gallerys
exports.getAllgallerys = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ title: regex }],
      };
    }
    // condition.type = req.body.type;
    console.log(condition);
    const gallerys = await galleryModel
      .find(condition)
      .sort({ logCreatedDate: -1 });
    if (gallerys) {
      res.status(200).json({
        success: true,
        message: "Gallery items have been retrived successfully ",
        gallerys: gallerys,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
//   edit faq
exports.editgallery = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const faq = await galleryModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          title: req.body.title,
          image: req.file ? req.file.path : console.log("No Img"),
          status: req.body.status,
          type: req.body.type,
          youtubeLink: req.body.youtubeLink,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (faq) {
      res.status(200).json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//   delete faq
exports.deletegallery = async function (req, res) {
  try {
    const gallery = await galleryModel.findOneAndDelete({ _id: req.params.id });
    if (gallery) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: "false", message: "Something went wrong" });
  }
};
