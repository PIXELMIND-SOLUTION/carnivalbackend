// importing models
const howtojoinModel = require("../../model/howTojoin");
const { DateTime } = require("luxon");

// get howtojoin
exports.gethowtojoin = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const howtojoin = await howtojoinModel.findOne({});

    if (howtojoin === null) {
      const howtojoinObj = new howtojoinModel({
        title: "",
        description: "",
        benefits: "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      const savehowtojoin = await howtojoinObj.save();
      if (savehowtojoin) {
        return res.status(200).json({
          success: true,
          message: "How to join data has been retrived successfully",
          howtojoin: savehowtojoin ?? {},
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "How to join data has been retrived successfully",
        howtojoin: howtojoin ?? {},
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// update howtojoin
exports.edithowtojoin = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const Uphowtojoin = await howtojoinModel.updateOne(
      {},
      {
        $set: {
          title: req.body.title,
          description: req.body.description,
          benefits: req.body.benefits,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (Uphowtojoin) {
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
