// importing models
const latestInfoModel = require("../../model/latestInfo");
const { DateTime } = require("luxon");

// get latestinfo
exports.getlatestinfo = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const latestInfo = await latestInfoModel.findOne({});

    if (latestInfo === null) {
      const latestInfoObj = new latestInfoModel({
        title: "",
        description: "",
        fromDate: "",
        toDate: "",
        address: "",
        count: "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      const savelatestInfo = await latestInfoObj.save();
      if (savelatestInfo) {
        return res.status(200).json({
          success: true,
          message: "Latest info data has been retrived successfully",
          latestInfo: savelatestInfo ?? {},
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "Latest info data has been retrived successfully",
        latestInfo: latestInfo ?? {},
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// update latestInfo
exports.editlatestInfo = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const UplatestInfo = await latestInfoModel.updateOne(
      {},
      {
        $set: {
          title: req.body.title,
          description: req.body.description,
          fromDate: req.body.fromDate,
          toDate: req.body.toDate,
          address: req.body.address,
          count: req.body.count,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (UplatestInfo) {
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
