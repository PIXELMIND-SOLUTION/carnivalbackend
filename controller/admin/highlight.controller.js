// importing models
const highlightModel = require("../../model/highlight");
const { DateTime } = require("luxon");

// get highlight
exports.gethighlight = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const highlight = await highlightModel.findOne({});

    if (highlight === null) {
      const highlightObj = new highlightModel({
        title: "",
        description: "",
        image: "",
        features: "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      const savehighlight = await highlightObj.save();
      if (savehighlight) {
        return res.status(200).json({
          success: true,
          message: "Highlight data has been retrived successfully",
          highlight: savehighlight ?? {},
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "Highlight data has been retrived successfully",
        highlight: highlight ?? {},
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// update hightlight
exports.edithightlight = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const Uphightlight = await highlightModel.updateOne(
      {},
      {
        $set: {
          title: req.body.title,
          description: req.body.description,
          image: req.file ? req.file.path : console.log("No Img"),
          features: JSON.parse(req.body.features),
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (Uphightlight) {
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
