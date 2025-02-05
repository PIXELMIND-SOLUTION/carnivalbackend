// importing models
const slotsModel = require("../../model/slots");
const theatre = require("../../model/theatre");
const theatreModel = require("../../model/theatre");
const { DateTime } = require("luxon");
const { mongoose } = require("mongoose");

const ObjectId = mongoose.Types.ObjectId;

// add slots
// exports.addSlots = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     // Fetch the theatre details
//     const theatre = await theatreModel.findOne(
//       { _id: req.body.theatreId },
//       { name: 1 }
//     );
//     if (!theatre) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Theatre not found" });
//     }

//     const slotObj = new slotsModel({
//       theatreId: req.body.theatreId,
//       theatreName: theatre ? theatre.name : "",
//       timings: req.body.timings,
//       strike: req.body.strike,
//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     });

//     const saveslot = await slotObj.save();
//     if (saveslot) {
//       res.status(200).json({ success: true, message: "Slot's has been added" });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

//29-08-204
exports.addSlots = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch the theatre details
    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1 }
    );
    if (!theatre) {
      return res
        .status(404)
        .json({ success: false, message: "Theatre not found" });
    }

    const updatedTimings = req.body.timings.map((timing) => ({
      ...timing,
      //_id: new mongoose.Types.ObjectId(),
      _id: timing._id
        ? new mongoose.Types.ObjectId(timing._id)
        : new mongoose.Types.ObjectId(),
      isActive: timing.isActive !== undefined ? timing.isActive : true,
      // isBooked: timing.isBooked !== undefined ? timing.isBooked : true, //
    }));

    // Create the slot object with the updated timings
    const slotObj = new slotsModel({
      theatreId: req.body.theatreId,
      theatreName: theatre.name,
      timings: updatedTimings, // Use the updated timings array
      strike: req.body.strike,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveslot = await slotObj.save();
    if (saveslot) {
      res.status(200).json({ success: true, message: "Slots have been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
exports.UPDATINGTHESLOTS = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1 }
    );

    const Upslots = await slotsModel.updateOne(
      {},
      {
        $set: {
          theatreId: req.body.theatreId,
          theatreName: theatre ? theatre.name : "",
          timings: req.body.timings,
          strike: req.body.strike,
          status: req.body.status,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (Upslots) {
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

// get all slots
exports.getAlltheslots = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ theatreName: regex }],
      };
    }
    if (req.body.theatreId && req.body.theatreId !== "") {
      condition.theatreId = req.body.theatreId;
    }
    console.log(condition);
    const slots = await slotsModel.find(condition).sort({
      logCreatedDate: -1,
    });
    if (slots) {
      res.status(200).json({
        success: true,
        message: "slots have been retrived successfully",
        slots: slots,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit slot
exports.editslot = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const theatre = await theatreModel.findOne({ _id: req.body.theatreId });
    if (!theatre) {
      return res
        .status(404)
        .json({ success: false, message: "Theatre not found" });
    }

    const updatedTimings = req.body.timings.map((timing) => ({
      ...timing,
      //_id: new mongoose.Types.ObjectId(),
      _id: timing._id
        ? new mongoose.Types.ObjectId(timing._id)
        : new mongoose.Types.ObjectId(),
      isActive: timing.isActive !== undefined ? timing.isActive : true,
      // isBooked: timing.isBooked !== undefined ? timing.isBooked : true, //
    }));

    const slot = await slotsModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          theatreId: req.body.theatreId,
          theatreName: theatre ? theatre.name : "",
          // timings: req.body.timings,
          timings: updatedTimings,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (slot) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete slot
exports.deleteslot = async function (req, res) {
  try {
    const service = await slotsModel.findByIdAndDelete({
      _id: req.params.id,
    });

    if (service) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
// getslotbyid
exports.getslotbyid = async function (req, res) {
  try {
    const slot = await slotsModel.findOne({ _id: req.body.id });

    if (slot) {
      res.status(200).json({
        success: true,
        message: "Slot details have been retrived successfully",
        slot,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//
exports.upatestatusactiveandinactive = async function (req, res) {
  try {
    console.log(req.body);
    const { _id, timingId, isActive, theatreId } = req.body; // Get parameters from request body

    // // Ensure required parameters are provided
    // if (!id || !timingId || isActive === undefined) {
    //   return res
    //     .status(400)
    //     .json({ success: false, message: "Missing required parameters" });
    // }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Find and update the timing slot directly
    /* const result = await slotsModel.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(id),
        theatreId: new mongoose.Types.ObjectId(theatreId),
        // "timings._id": timingId,
        "timings._id": new mongoose.Types.ObjectId(timingId),
      },
      {
        $set: {
          "timings.$[elem].isActive": isActive, // Update isActive for the matched timing
          logModifiedDate: logDate,
        },
      },
      {
        arrayFilters: [{ "elem._id": new mongoose.Types.ObjectId(timingId) }], // Match the timing element
        new: true,
      }
    );
*/
    let upData;
    const slotdata = await slotsModel.findOne({
      _id: new ObjectId(_id),
    });

    console.log(slotdata, "slotdata");

    const mappedTimings = slotdata.timings.map((timing, index) => {
      return {
        _id: timing._id,
        isActive:
          timing._id.toString() == timingId.toString()
            ? isActive
            : timing.isActive,
        fromtime: timing.fromtime,
        totime: timing.totime,
      };
    });

    console.log(mappedTimings);
    const result = await slotsModel.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(_id),
      },
      {
        $set: {
          timings: mappedTimings, // Update isActive for the matched timing
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );

    if (!result) {
      return res
        .status(400)
        .json({ success: false, message: "Slot not found or update failed" });
    }

    res.status(200).json({
      success: true,
      message: "Updated successfully",
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

/***********************************************************************************************************/
// exports.upatestatusactiveandinactive = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const { id, timingId, theatreId, isActive } = req.body;

//     // Find the document to get the relevant timing
//     const document = await slotsModel.aggregate([
//       {
//         $match: {
//           _id: id,
//           theatreId: theatreId,
//           timings: {
//             $elemMatch: { _id: timingId },
//           },
//         },
//       },
//       {
//         $unwind: "$timings",
//       },
//       {
//         $match: {
//           "timings._id": timingId,
//         },
//       },
//       {
//         $project: {
//           _id: 1,
//           theatreId: 1,
//           timings: 1,
//         },
//       },
//     ]);

//     if (!document || document.length === 0) {
//       return res
//         .status(404)
//         .json({ success: false, message: "No matching slot found" });
//     }

//     // Update the specific timing
//     const result = await slotsModel.findOneAndUpdate(
//       { _id: id, theatreId: theatreId, "timings._id": timingId },
//       {
//         $set: {
//           "timings.$.isActive": isActive,
//           logModifiedDate: logDate,
//         },
//       },
//       { new: true } // Return the updated document
//     );

//     if (result) {
//       // Find the updated timing object
//       const updatedTiming = result.timings.find(
//         (timing) => timing._id.toString() === timingId
//       );

//       res.status(200).json({
//         success: true,
//         message: "Updated successfully",
//         updatedTiming, // Include the updated timing object in the response
//         timings: result.timings, // Include the full timings array in the response
//       });
//     } else {
//       res.status(404).json({
//         success: false,
//         message: "No matching timing found",
//         timings: document.timings, // Return the timings before the update if no matching timing is found
//       });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ success: false, message: "Something went wrong" });
//   }
// };
