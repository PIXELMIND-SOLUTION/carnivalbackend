// importing models
const serviceModel = require("../../model/services");
const { DateTime } = require("luxon");

//add service
exports.addservice = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const serviceObj = new serviceModel({
      name: req.body.name,
      image: req.file ? req.file.path : "",
      description: req.body.description,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveService = await serviceObj.save();
    if (saveService) {
      res
        .status(200)
        .json({ success: true, message: "Service has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getall services
exports.getallservices = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);

    const services = await serviceModel.find(condition).sort({
      logCreatedDate: -1,
    });

    if (services) {
      res.status(200).json({
        success: true,
        message: "Service's details have been retrived successfully",
        services: services,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit service
exports.editservice = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const service = await serviceModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          image: req.file ? req.file.path : console.log("No Img"),
          description: req.body.description,
          status: req.body.status,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (service) {
      res.status(200).json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete service
exports.deleteservice = async function (req, res) {
  try {
    const service = await serviceModel.findByIdAndDelete({
      _id: req.params.id,
    });

    if (service) {
      res.status(200).json({ success: true, message: "Delted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getbyid
exports.getservicebyid = async function (req, res) {
  try {
    const service = await serviceModel.findOne(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (service) {
      res.status(200).json({
        success: true,
        message: "Service details have been retrived successfully",
        service,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
