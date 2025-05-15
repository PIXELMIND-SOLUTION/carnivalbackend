// importing models
const bookingModel = require("../../model/booking");
const slotsModel = require("../../model/slots");
const theatreModel = require("../../model/theatre");
const { DateTime } = require("luxon");
const mongoose = require("mongoose");
const slotmanagementModel = require("../../model/slotmanagenent");
const planModel = require("../../model/plan");

//get all confirmed bookings
exports.getallconfirmedbookingsforadmin = async function (req, res) {
  let condition = {};
  const { fromDate, toDate, slotId, slotStartTime, slotEndTime, time } =
    req.body; // Extract status from query parameters

  var dates = req.body.logCreatedDate;
  // for a single date to get the records on the particular day
  var singleDate = req.body.singleDate;

  // Utility function to validate date format (YYYY-MM-DD)
  function isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    return regex.test(dateString);
  }

  // Handle singleDate parameter for records on a particular day
  if (singleDate && isValidDate(singleDate)) {
    // Single date provided, get records for the exact date
    condition.date = singleDate;
  }

  // Set the condition for "booking-confirmed" and "completed"
  condition.status = "booking-confirmed";
  condition.transactionStatus = "completed"; // Add condition for transactionStatus

  console.log(condition, "condition");

  const searchQuery = req.query.searchQuery || req.body.searchQuery || "";

  try {
    let pipeline = [
      {
        $sort: {
          logCreatedDate: -1,
        },
      },
      // {
      //   $lookup: {
      //     from: "payments",
      //     localField: "_id",
      //     foreignField: "bookingId",
      //     as: "payment",
      //   },
      // },
      // {
      //   $unwind: {
      //     path: "$payment",
      //     preserveNullAndEmptyArrays: true,
      //   },
      // },
      {
        $project: {
          orderId: 1,
          date: 1,
          time: 1,
          theatreId: 1,
          theatreName: 1,
          occasionId: 1,
          occasionName: 1,
          couponId: 1,
          couponCode: 1,
          couponAmount: 1,
          planId: 1,
          planName: 1,
          planOfferPrice: 1,
          slotId: 1,
          slotDate: 1,
          slotTime: 1,
          theatrePrice: 1,
          extraPersonPrice: 1,
          gst: 1,
          subTotal: 1,
          totalPrice: 1,
          userName: 1,
          userEmail: 1,
          userPhone: 1,
          status: 1,
          transactionId: 1,
          transactionStatus: 1,
          logCreatedDate: 1,
          cancellReason: 1,
          products: 1,
          type: 1,
          decoration: 1,
          advancePayment: 1,
          queries: 1,  // Include queries field in the projection

        },
      },
    ];

    // Add search query filter if provided
    if (searchQuery) {
      pipeline.push({
        $match: {
          $or: [
            { theatreName: { $regex: new RegExp(searchQuery, "i") } },
            { userName: { $regex: new RegExp(searchQuery, "i") } },
            { userPhone: { $regex: new RegExp(searchQuery, "i") } },
            { orderId: { $regex: new RegExp(searchQuery, "i") } },
            { occasionName: { $regex: new RegExp(searchQuery, "i") } },
            { status: { $regex: new RegExp(searchQuery, "i") } },
          ],
        },
      });
    }

    pipeline.push({
      $match: condition,
    });

    //slot time filter
    if (slotStartTime && slotEndTime) {
      condition.$expr = {
        $and: [
          {
            $eq: [
              { $arrayElemAt: [{ $split: ["$time", " / "] }, 0] },
              slotStartTime,
            ],
          },
          {
            $eq: [
              { $arrayElemAt: [{ $split: ["$time", " / "] }, 1] },
              slotEndTime,
            ],
          },
        ],
      };
    }

    const data = await bookingModel.aggregate(pipeline);

    let confirmedBookingExcell = [];

    let confirmedproductsListExcell = [];

    data.map((val) => {
      let obj = {
        orderId: val.orderId,
        date: val.date,
        time: val.time,
        theatreName: val.theatreName,
        occasionName: val.occasionName,
        couponCode: val.couponCode,
        planName: val.planName,
        planOfferPrice: val.planOfferPrice,
        theatrePrice: val.theatrePrice,
        extraPersonPrice: val.extraPersonPrice,
        gst: val.gst,
        subTotal: val.subTotal,
        totalPrice: val.totalPrice,
        userName: val.userName,
        userEmail: val.userEmail,
        userPhone: val.userPhone,
        status: val.status,
        transactionId: val.transactionId,
        transactionStatus: val.transactionStatus,
        couponAmount: val.couponAmount,
        queries: val.queries || null,  // Add queries to the output

      };

      confirmedBookingExcell.push(obj);
    });

    await Promise.all(
      data.map(async (val) => {
        let productList = [];

        if (val.type === "combo") {
          // Fetch the plan document
          const planId = new mongoose.Types.ObjectId(val.planId);
          try {
            const plan = await planModel.findById(planId).lean();

            if (plan && plan.productIds && plan.productIds.length > 0) {
              // Map productIds to product names
              productList = plan.productIds.map((product) => ({
                productName: product.label, // Assuming label is the product's name
                productQuantity: 1, // Adjust quantity as needed
              }));
            }
          } catch (error) {
            console.error("Error fetching plan:", error);
          }
        } else if (val.products && val.products.length > 0) {
          productList = val.products.map((product) => ({
            productName: product.name,
            productQuantity:
              product.type === "cake"
                ? product.quantity == "500"
                  ? "500 GMS"
                  : product.quantity + " KGS"
                : product.quantity,
          }));
        }

        if (productList.length > 0) {
          confirmedproductsListExcell.push({
            orderId: val.orderId,
            products: productList,
            queries: val.queries || [], // ✅ Add this line

          });
        }
      })
    );

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      data,
      confirmedBookingExcell,
      confirmedproductsListExcell,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//edit slot by date and for theatre
// exports.edittheatreslottimingsbydate = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });
//     const time = istDateTime.toFormat("hh:mm a");

//     // Find the slot by theatreId, fromtime, and totime
//     const slot = await slotsModel.findOne({
//       theatreId: new mongoose.Types.ObjectId(req.body.theatreId),
//       timings: {
//         $elemMatch: {
//           fromtime: req.body.fromtime,
//           totime: req.body.totime,
//         },
//       },
//     });

//     if (!slot) {
//       return res.status(404).json({
//         success: false,
//         message: "Slot not found for the given timings and theatreId",
//       });
//     }

//     // Find the specific timing within the slot’s timings array
//     const timing = slot.timings.find(
//       (timing) =>
//         timing.fromtime === req.body.fromtime &&
//         timing.totime === req.body.totime
//     );

//     if (!timing) {
//       return res.status(404).json({
//         success: false,
//         message: "Timing not found in slot's timings array",
//       });
//     }

//     // Create a new slot management entry
//     const upddate = new slotmanagementModel({
//       theatreId: req.body.theatreId,
//       theatreName: slot.theatreName || "",
//       date: req.body.date,
//       slotId: timing._id,
//       slotObjectId: slot._id,
//       //isActive: true,
//       isActive: req.body.isActive,
//       fromtime: timing.fromtime,
//       totime: timing.totime,
//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     });

//     // Save the document to the database
//     await upddate.save();

//     // Send success response
//     res.status(200).json({
//       success: true,
//       message: "Slot timing updated successfully",
//       data: upddate,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

exports.edittheatreslottimingsbydate = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    // Find the slot by theatreId, fromtime, and totime
    const slot = await slotsModel.findOne({
      theatreId: new mongoose.Types.ObjectId(req.body.theatreId),
      timings: {
        $elemMatch: {
          fromtime: req.body.fromtime,
          totime: req.body.totime,
        },
      },
    });

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "Slot not found for the given timings and theatreId",
      });
    }

    // Find the specific timing within the slot’s timings array
    const timing = slot.timings.find(
      (timing) =>
        timing.fromtime === req.body.fromtime &&
        timing.totime === req.body.totime
    );

    if (!timing) {
      return res.status(404).json({
        success: false,
        message: "Timing not found in slot's timings array",
      });
    }

    // Check if the slot management entry already exists for the same date and time
    const existingSlot = await slotmanagementModel.findOne({
      theatreId: req.body.theatreId,
      date: req.body.date,
      fromtime: timing.fromtime,
      totime: timing.totime,
    });

    if (existingSlot) {
      // If the slot management entry already exists, just update it instead of creating a new one
      existingSlot.isActive = req.body.isActive; // Update isActive field
      existingSlot.logModifiedDate = logDate; // Update modified date

      // Save the updated document
      await existingSlot.save();

      // Send success response
      return res.status(200).json({
        success: true,
        message: "Slot timing updated successfully",
        data: existingSlot,
      });
    } else {
      // If the slot management entry does not exist, create a new entry
      const upddate = new slotmanagementModel({
        theatreId: req.body.theatreId,
        theatreName: slot.theatreName || "",
        date: req.body.date,
        slotId: timing._id,
        slotObjectId: slot._id,
        isActive: req.body.isActive,
        fromtime: timing.fromtime,
        totime: timing.totime,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });

      // Save the new document to the database
      await upddate.save();

      // Send success response
      return res.status(200).json({
        success: true,
        message: "Slot timing added successfully",
        data: upddate,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
