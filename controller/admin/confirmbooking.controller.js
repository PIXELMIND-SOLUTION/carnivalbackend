// importing models
const bookingModel = require("../../model/booking");
const slotsModel = require("../../model/slots");
const theatreModel = require("../../model/theatre");
const { DateTime } = require("luxon");
const mongoose = require("mongoose");
const slotmanagementModel = require("../../model/slotmanagenent");
const planModel = require("../../model/plan");

exports.getallconfirmedbookingsforadmin = async function (req, res) {
  try {
    const {
      fromDate,
      toDate,
      singleDate,
      slotId,
      slotStartTime,
      slotEndTime,
      time,
      filterType,
      searchQuery = "",
      page,
      limit,
    } = req.body;

    const isFilterApplied =
      filterType ||
      fromDate ||
      toDate ||
      singleDate ||
      slotId ||
      slotStartTime ||
      slotEndTime ||
      time ||
      searchQuery.trim() !== "";

    const match = { status: "booking-confirmed" };

    const isValidDateString = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);

    const todayDate = new Date();
    const today = todayDate.toISOString().slice(0, 10);
    const yesterdayDate = new Date(todayDate);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().slice(0, 10);

    if (filterType === "today") {
      match.date = today;
    } else if (filterType === "yesterday") {
      match.date = yesterday;
    } else if (singleDate && isValidDateString(singleDate)) {
      match.date = singleDate;
    } else {
      if (fromDate && isValidDateString(fromDate)) {
        match.date = { ...(match.date || {}), $gte: fromDate };
      }
      if (toDate && isValidDateString(toDate)) {
        match.date = { ...(match.date || {}), $lte: toDate };
      }
    }

    if (slotId) match.slotId = slotId;

    if (slotStartTime && slotEndTime) {
      match.$expr = {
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
    } else if (time) {
      match.time = time;
    }

    const searchConditions = [];
    if (searchQuery.trim() !== "") {
      const regex = new RegExp(searchQuery, "i");
      searchConditions.push(
        { theatreName: { $regex: regex } },
        { userName: { $regex: regex } },
        { userPhone: { $regex: regex } },
        { orderId: { $regex: regex } },
        { occasionName: { $regex: regex } },
        { status: { $regex: regex } },
        { bookingSource: { $regex: regex } },
        { heardFrom: { $regex: regex } },
        { referredCode: { $regex: regex } } // Added referredCode to search
      );
    }

    // Base pipeline
    const pipeline = [{ $match: match }];
    if (searchConditions.length > 0) {
      pipeline.push({ $match: { $or: searchConditions } });
    }

    // Lookup theatre details (using ObjectId)
    pipeline.push({
      $lookup: {
        from: "theatres",
        localField: "theatreId",
        foreignField: "_id",
        as: "theatreDetails",
      },
    });
    pipeline.push({
      $unwind: { path: "$theatreDetails", preserveNullAndEmptyArrays: true },
    });

    // Lookup address details
    pipeline.push({
      $lookup: {
        from: "addresses",
        localField: "theatreDetails.address",
        foreignField: "_id",
        as: "addressDetails",
      },
    });
    pipeline.push({
      $unwind: { path: "$addressDetails", preserveNullAndEmptyArrays: true },
    });

    // Sorting
    pipeline.push({ $sort: { logCreatedDate: -1 } });

    // Count total
    const countPipeline = [...pipeline, { $count: "total" }];
    const countResult = await bookingModel.aggregate(countPipeline);
    const totalCount = countResult.length > 0 ? countResult[0].total : 0;

    // Pagination
    let finalPage = 1;
    let finalLimit = 10;
    if (!isFilterApplied) {
      finalPage = page ? parseInt(page) : 1;
      finalLimit = limit ? parseInt(limit) : 10;
      pipeline.push({ $skip: (finalPage - 1) * finalLimit });
      pipeline.push({ $limit: finalLimit });
    }

    // Projection
    pipeline.push({
      $project: {
        orderId: 1,
        date: 1,
        time: 1,
        theatreId: 1,
        theatreName: "$theatreDetails.name",
        theatreImage: "$theatreDetails.image",
        theatrePrice: "$theatreDetails.price",
        theatreOfferPrice: "$theatreDetails.offerPrice",
        maxPeople: "$theatreDetails.maxPeople",
        description: "$theatreDetails.description",
        features: "$theatreDetails.features",
        extraPersonPrice: "$theatreDetails.extraPersonprice",

        // Address fields
        addressId: "$addressDetails._id",
        addressName: "$addressDetails.name",
        addressPhone: "$addressDetails.phone",
        addressLine1: "$addressDetails.addressLine1",
        addressLine2: "$addressDetails.addressLine2",
        city: "$addressDetails.city",
        state: "$addressDetails.state",
        postalCode: "$addressDetails.postalCode",
        country: "$addressDetails.country",
        landmark: "$addressDetails.landmark",

        // Booking fields
        userName: 1,
        userEmail: 1,
        userPhone: 1,
        status: 1,
        transactionId: 1,
        transactionStatus: 1,
        logCreatedDate: 1,
        queries: 1,
        bookingSource: 1,
        heardFrom: 1,
        referredCode: 1, // Added referredCode field
        products: 1,
        type: 1,
        couponCode: 1,
        couponAmount: 1,
        planName: 1,
        planOfferPrice: 1,
        theatrePrice: 1,
        extraPersonPrice: 1,
        gst: 1,
        subTotal: 1,
        totalPrice: 1,
        occasionName: 1,
      },
    });

    const data = await bookingModel.aggregate(pipeline);

    // Excel data
    const confirmedBookingExcell = data.map((val) => ({
      orderId: val.orderId,
      date: val.date,
      time: val.time,
      theatreName: val.theatreName,
      theatreAddress: val.addressLine1 + ", " + val.city,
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
      queries: val.queries || null,
      bookingSource: val.bookingSource || "BingEnjoy",
      heardFrom: val.heardFrom || "",
      referredCode: val.referredCode || "", // Added referredCode to excel data
    }));

    const confirmedproductsListExcell = [];

    for (const val of data) {
      let productList = [];

      if (val.type === "combo") {
        try {
          const plan = await planModel.findById(val.planId).lean();
          if (plan?.productIds?.length > 0) {
            productList = plan.productIds.map((p) => ({
              productName: p.label,
              productQuantity: 1,
            }));
          }
        } catch (e) {
          console.error("Plan fetch error:", e);
        }
      } else if (Array.isArray(val.products)) {
        productList = val.products.map((prod) => ({
          productName: prod.name,
          productQuantity:
            prod.type === "cake"
              ? prod.quantity == "500"
                ? "500 GMS"
                : prod.quantity + " KGS"
              : prod.quantity,
        }));
      }

      if (productList.length > 0) {
        confirmedproductsListExcell.push({
          orderId: val.orderId,
          products: productList,
          queries: val.queries || [],
          bookingSource: val.bookingSource || "BingEnjoy",
          heardFrom: val.heardFrom || "",
          referredCode: val.referredCode || "", // Added referredCode to products list
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      data,
      confirmedBookingExcell,
      confirmedproductsListExcell,
      page: !isFilterApplied ? finalPage : null,
      limit: !isFilterApplied ? finalLimit : null,
      totalCount,
      totalPages: !isFilterApplied ? Math.ceil(totalCount / finalLimit) : 1,
    });
  } catch (err) {
    console.error("Error in getAllConfirmedBookingsForAdmin:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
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
