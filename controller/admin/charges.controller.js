// importing models
const chargesModel = require("../../model/charges");
const { DateTime } = require("luxon");

// get
exports.getCharges = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const charges = await chargesModel.findOne({});

    if (charges === null) {
      const chargesObj = new chargesModel({
        transactionCharges: "",
        foodGst: "",
        advancePayment: "",
        bookingGst: "",
        comboAdvancePayment: "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      const savecharges = await chargesObj.save();
      if (savecharges) {
        return res.status(200).json({
          success: true,
          message: "Data has been retrieved successfully",
          charges: savecharges ?? {},
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "Data has been retrieved successfully",
        charges: charges ?? {},
      });
    }
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

// update

exports.updatechargestransaction = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const upSet = await chargesModel.updateOne(
      {},
      {
        $set: {
          transactionCharges: req.body.transactionCharges,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (upSet) {
      return res.status(200).json({
        success: true,
        message: "Transaction charges has been updated",
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Bad request",
      });
    }
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

//   update foodGst
exports.updatefoodgst = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const upSet = await chargesModel.updateOne(
      {},
      {
        $set: {
          foodGst: req.body.foodGst,
          theatreGst: req.body.theatreGst,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (upSet) {
      return res.status(200).json({
        success: true,
        message: "Gst has been updated",
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Bad request",
      });
    }
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

// update theatreGst
exports.updatetheatregst = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const upSet = await chargesModel.updateOne(
      {},
      {
        $set: {
          theatreGst: req.body.theatreGst,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (upSet) {
      return res.status(200).json({
        success: true,
        message: "Gst has been updated",
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Bad request",
      });
    }
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

// get gst
exports.getgst = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const charges = await chargesModel.findOne({});

    if (charges === null) {
      const chargesObj = new chargesModel({
        gst: "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      const savecharges = await chargesObj.save();
      if (savecharges) {
        return res.status(200).json({
          success: true,
          message: "Data has been retrieved successfully",
          charges: savecharges ?? {},
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "Data has been retrieved successfully",
        charges: charges ?? {},
      });
    }
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

//update all gsts
exports.updateallgsts = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const Upcontactus = await chargesModel.updateOne(
      {},
      {
        $set: {
          transactionCharges: req.body.transactionCharges,
          foodGst: req.body.foodGst,
          advancePayment: req.body.advancePayment,
          bookingGst: req.body.bookingGst,
          comboAdvancePayment: req.body.comboAdvancePayment,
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
