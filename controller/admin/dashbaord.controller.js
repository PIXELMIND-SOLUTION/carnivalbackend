// importing models
const { DateTime } = require("luxon");
const theatreModel = require("../../model/theatre");
const occasionModel = require("../../model/occasion");
const bookingModel = require("../../model/booking");
const mongoose = require("mongoose");
const paymentModel = require("../../model/payments");
const planModel = require("../../model/plan");
const userModel = require("../../model/user");
const productModel = require("../../model/product");
const categoryModel = require("../../model/category");
const ObjectId = mongoose.Types.ObjectId;
const posordersModel = require("../../model/order");

// dashbaord
exports.getdashboard = async function (req, res) {
  try {
    //  graph monthly:
    const months = [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
      "12",
    ];

    // occasions
    const occasions = await occasionModel.countDocuments({});

    // theatres
    const theatres = await theatreModel.countDocuments({});

    // bookings
    const bookings = await bookingModel.countDocuments({});

    // PENDING BOOKING COUNT
    const pendingBookingCount = await bookingModel.countDocuments({
      status: "pending",
    });

    // Function to round to a specific number of decimal places
    function roundTo(value, places) {
      const factor = Math.pow(10, places);
      return Math.round(value * factor) / factor;
    }

    // Calculate total amount from all bookings
    const allbookings = await bookingModel.find({ status: "completed" });
    let amount = 0;
    allbookings.forEach((booking) => {
      //console.log("Booking amount:", booking.amount);
      amount += Number(booking.totalPrice) || 0; // Convert to number and handle NaN
    });
    amount = Math.floor(amount);
    console.log("Total amount----------------:", amount);

    // Calculate total amount from all bookings
    const allposorders = await posordersModel.find();
    let posAmount = 0;
    allposorders.forEach((posbooking) => {
      //console.log("posBooking posAmount:", booking.posAmount);
      posAmount += Number(posbooking.totalAmount) || 0; // Convert to number and handle NaN
    });
    posAmount = Math.floor(posAmount);
    console.log("Total posAmount----------------:", posAmount);

    const latestBookings = await bookingModel.aggregate([
      {
        $project: {
          orderId: 1,
          date: 1,
          time: 1,
          userName: 1,
          userEmail: 1,
          userPhone: 1,
          status: 1,
          logCreatedDate: 1,
        },
      },

      {
        $sort: {
          logCreatedDate: -1, // Assuming 'createdAt' is the field that stores the creation date
        },
      },
      {
        $limit: 10,
      },
    ]);

    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;

    //monthly bookings
    const monthlybookings = await Promise.all(
      months.map(async (month) => {
        const year = new Date().getMonth() < month - 1 ? nextYear : currentYear;

        const startDate = new Date(`${year}-${month}-01`)
          .toISOString()
          .slice(0, 10); //+
        //"T00:00:00.000+05:30";
        // "T00:00:00.000Z";
        const endDate = new Date(
          `${year}-${month}-${new Date(year, month, 0).getDate()}`
        )
          .toISOString()
          .slice(0, 10); //+ "T23:23:23.999+05:30"; // "T23:59:59.999Z";

        let condition = {
          logCreatedDate: {
            $gte: startDate,
            $lt: endDate,
          },
          //status: { $ne: "pending" } // Not equal to "active"
        };
        console.log(condition);
        return await bookingModel.countDocuments(condition);
      })
    );

    //

    // monthly AMOUNT
    const monthlyAmount = await Promise.all(
      months.map(async (month) => {
        const year = new Date().getMonth() < month - 1 ? nextYear : currentYear;

        const startDate = new Date(`${year}-${month}-01`)
          .toISOString()
          .slice(0, 10);
        const endDate = new Date(
          `${year}-${month}-${new Date(year, month, 0).getDate()}`
        )
          .toISOString()
          .slice(0, 10);

        const condition = {
          logCreatedDate: {
            $gte: startDate,
            $lt: endDate,
          },
        };

        console.log(condition);

        const bookings = await bookingModel.find(condition);
        let monthlyTotal = 0;

        bookings.forEach((booking) => {
          monthlyTotal += Number(booking.totalPrice) || 0;
        });

        // return monthlyTotal;
        return Math.round(monthlyTotal); // Round to nearest integer
      })
    );

    console.log("Monthly Amounts-------------:", monthlyAmount);

    res.status(200).json({
      success: true,
      message: "Data retrived successfully",
      theatres,
      occasions,
      bookings,
      amount,
      latestBookings,
      monthlybookings,
      monthlyAmount,
      pendingBookingCount,
      //
      posAmount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//GET ALL BOOKINGS
exports.getallbookings = async function (req, res) {
  let condition = {};
  const { status, fromDate, toDate, slotId, slotStartTime, slotEndTime, time } =
    req.body; // Extract status from query parameters

  var dates = req.body.logCreatedDate;

  var singleDate = req.body.singleDate;

  // Utility function to validate date format (YYYY-MM-DD)
  function isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    return regex.test(dateString);
  }

  // //-- Handle singleDate parameter ||// for a single date to get the records on the particular day
  if (singleDate && isValidDate(singleDate)) {
    // Single date provided, get records for the entire day
    condition.logCreatedDate = {
      $gte: new Date(singleDate + "T00:00:00.000Z").toISOString(),
      $lte: new Date(singleDate + "T23:59:59.999Z").toISOString(),
    };
  }

  // Ensure dates are valid and properly formatted
  if (Array.isArray(dates) && dates.length > 0) {
    if (dates.length > 1 && isValidDate(dates[0]) && isValidDate(dates[1])) {
      condition.logCreatedDate = {
        $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
        $lte: new Date(dates[1] + "T23:59:59.999Z").toISOString(),
      };
    } else if (dates.length === 1 && isValidDate(dates[0])) {
      condition.logCreatedDate = {
        $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
        $lte: new Date(dates[0] + "T23:59:59.999Z").toISOString(),
      };
    }
  }

  if (
    fromDate !== "" &&
    toDate !== "" &&
    isValidDate(fromDate) &&
    isValidDate(toDate)
  ) {
    if (fromDate === toDate) {
      // If fromDate and toDate are the same, filter for a single date
      condition.logCreatedDate = {
        $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
        $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
      };
    } else {
      // If fromDate and toDate are different, filter for a date range
      condition.logCreatedDate = {
        $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
        $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
      };
    }
  }

  // // Log the constructed logCreatedDate condition
  // console.log(
  //   "Constructed logCreatedDate condition:",
  //   condition.logCreatedDate
  // );

  if (slotId && slotId !== "") {
    condition.slotId = new mongoose.Types.ObjectId(slotId);
  }

  console.log(condition, "condition");

  const searchQuery = req.query.searchQuery || req.body.searchQuery || "";

  try {
    let pipeline = [
      {
        $sort: {
          logCreatedDate: -1,
        },
      },
      {
        $lookup: {
          from: "payments",
          localField: "_id",
          foreignField: "bookingId",
          as: "payment",
        },
      },
      {
        $unwind: {
          path: "$payment",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          transactionId: "$payment.transactionId",
          transactionStatus: "$payment.transactionStatus",
        },
      },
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
        },
      },
    ];

    if (status) {
      pipeline.unshift({
        $match: { status: status }, // Filter based on status if provided
      });
    }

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

    return res
      .status(200)
      .json({ success: true, message: "Data retrieved successfully", data });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//cancell booking
// exports.cancellbooking = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const order = await bookingModel.findByIdAndUpdate(
//       { _id: req.params.id },
//       {
//         $set: {
//           status: req.body.status,
//           cancellReason: req.body.cancellReason,
//           logModifiedDate: logDate,
//         },
//       },
//       {
//         new: true,
//       }
//     );
//     if (order) {
//       res
//         .status(200)
//         .json({ success: true, message: "Order has been cancelled", order });
//     } else {
//       res.status(400).json({ success: false, message: "Order not found" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };
//----------------------//

// exports.cancellbooking = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     // Prepare the fields to update
//     const updateFields = {
//       status: req.body.status,

//       logModifiedDate: logDate,
//     };

//     // If the status is "cancelled", add the cancellation reason
//     if (req.body.status === "cancelled" && req.body.cancellReason) {
//       updateFields.cancellReason = req.body.cancellReason;
//     }

//     // Update the booking with the new status and other relevant fields
//     const order = await bookingModel.findByIdAndUpdate(
//       req.params.id,
//       { $set: updateFields },
//       { new: true }
//     );

//     // Check if the order was found and updated
//     if (order) {
//       const message =
//         req.body.status === "cancelled"
//           ? "Order has been cancelled"
//           : "Order status has been updated to completed";

//       res.status(200).json({ success: true, message, order });
//     } else {
//       res.status(400).json({ success: false, message: "Order not found" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };
//06-11-2024
exports.cancellbooking = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Prepare the fields to update
    const updateFields = {
      status: req.body.status, // status is passed in the body
      logModifiedDate: logDate,
    };

    // If the status is "cancelled", set transactionStatus to "cancelled"
    if (req.body.status === "cancelled") {
      updateFields.transactionStatus = "cancelled"; // Automatically set transactionStatus to "cancelled"
    }

    // If the status is "cancelled", add the cancellation reason
    if (req.body.status === "cancelled" && req.body.cancellReason) {
      updateFields.cancellReason = req.body.cancellReason;
    }

    // Update the booking with the new status, transaction status, and other relevant fields
    const order = await bookingModel.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    // Check if the order was found and updated
    if (order) {
      const message =
        req.body.status === "cancelled"
          ? "Order has been cancelled"
          : "Order status has been updated to canceled";

      res.status(200).json({ success: true, message, order });
    } else {
      res.status(400).json({ success: false, message: "Order not found" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//payments
// exports.getallpayments = async function (req, res) {
//   try {
//     let condition = {};
//     let pipeline = [
//       {
//         $lookup: {
//           from: "bookings",
//           localField: "bookingId",
//           foreignField: "_id",
//           as: "booking",
//         },
//       },
//       {
//         $unwind: {
//           path: "$booking",
//           preserveNullAndEmptyArrays: true,

//         },
//       },
//       {
//         $lookup: {
//           from: "theatres",
//           localField: "booking.theatreId",
//           foreignField: "_id",
//           as: "theatre",
//         },
//       },
//       {
//         $unwind: {
//           path: "$theatre",
//           preserveNullAndEmptyArrays: true,
//         },
//       },
//       {
//         $addFields: {
//           orderId: "$booking.orderId",
//           bookingTheatreObjectId: "$booking.theatreId",
//           bookingTheatreName: "$booking.theatreName",
//           bookingGst: "$booking.gst",
//           bookingOccasionName: "$booking.occasionName",
//           bookingType: "$booking.type",
//           //couponAmount: "$booking.couponAmount",
//           //
//           bookingTheatreId: "$theatre.theatreId",
//           //
//           paymentType: "$booking.paymentType",
//           advancePayment: "$booking.advancePayment",
//           remainingAmount: "$booking.remainingAmount",
//         },
//       },
//       {
//         $group: {
//           _id: "$_id",
//           bookingId: { $first: "$bookingId" },
//           subtotal: { $first: "$subtotal" },
//           gst: { $first: "$gst" },
//           couponCode: { $first: "$couponCode" },
//           amount: { $first: "$amount" },
//           totalPrice: { $first: "$totalPrice" },
//           userName: { $first: "$userName" },
//           userEmail: { $first: "$userEmail" },
//           userPhone: { $first: "$userPhone" },
//           transactionId: { $first: "$transactionId" },
//           transactionStatus: { $first: "$transactionStatus" },
//           logCreatedDate: { $first: "$logCreatedDate" },
//           logModifiedDate: { $first: "$logModifiedDate" },
//           couponAmount: { $first: "$couponAmount" },
//           orderId: { $first: "$orderId" },
//           bookingTheatreObjectId: { $first: "$bookingTheatreObjectId" },
//           bookingTheatreName: { $first: "$bookingTheatreName" },
//           bookingGst: { $first: "$bookingGst" },
//           bookingOccasionName: { $first: "$bookingOccasionName" },
//           bookingType: { $first: "$bookingType" },
//           bookingTheatreId: { $first: "$bookingTheatreId" },
//           //
//           paymentType: { $first: "$paymentType" },
//           advancePayment: { $first: "$advancePayment" },
//           remainingAmount: { $first: "$remainingAmount" },
//           //: { first: "couponAmount" },
//         },
//       },
//       // {
//       //   $project: {
//       //     bookingId: 1,
//       //     subtotal: 1,
//       //     gst: 1,
//       //     couponCode: 1,
//       //     amount: 1,
//       //     userName: 1,
//       //     userEmail: 1,
//       //     userPhone: 1,
//       //     transactionId: 1,
//       //     transactionStatus: 1,
//       //     logCreatedDate: 1,
//       //     logModifiedDate: 1,
//       //     couponAmount: 1,
//       //     //booking details
//       //     bookingTheatreObjectId: 1,
//       //     bookingTheatreName: 1,
//       //     bookingGst: 1,
//       //     bookingOccasionName: 1,
//       //     bookingType: 1,
//       //     //
//       //     bookingTheatreId: 1,
//       //   },
//       // },
//       {
//         $sort: {
//           logModifiedDate: -1,
//         },
//       },
//     ];

//     const payments = await paymentModel.aggregate(pipeline);

//     return res.status(200).json({
//       success: true,
//       message: "Payments have been retrieved successfully",
//       payments: payments,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

exports.getallpayments = async function (req, res) {
  try {
    let condition = { transactionStatus: "completed" };

    const payments = await bookingModel.aggregate([
      {
        $match: {
          ...condition,
        },
      },
      {
        $project: {
          orderId: 1,
          date: 1,
          time: 1,
          theatreId: 1,
          theatreName: 1,
          couponId: 1,
          couponCode: 1,
          userName: 1,
          userEmail: 1,
          userPhone: 1,
          type: 1,
          status: 1,
          transactionStatus: 1, // Ensure this field is included
          subTotal: 1,
          totalPrice: 1,
          transactionId: 1,
          advancePayment: 1,
          logCreatedDate: 1,
          logModifiedDate: 1,
        },
      },
      {
        $sort: {
          logModifiedDate: -1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Data have been retrieved successfully",
      payments: payments,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//

// Function to safely convert to ObjectId
const toObjectId = (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return new mongoose.Types.ObjectId(id);
  }
  throw new Error(`Invalid ObjectId: ${id}`);
};

exports.getbookingbyid = async function (req, res) {
  try {
    const bookingId = req.body.bookingId;

    const data = await bookingModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(bookingId),
        },
      },
      {
        $lookup: {
          from: "payments",
          localField: "_id",
          foreignField: "bookingId",
          as: "payment",
        },
      },
      {
        $unwind: {
          path: "$payment",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          transactionId: "$payment.transactionId",
          transactionStatus: "$payment.transactionStatus",
        },
      },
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
          products: 1,
          noOfPersons: 1,
          type: 1,
          cancellReason: 1,
          remainingAmount: 1,
          paymentType: 1,
          //advancePayment: 1,
          advancePayment: { $ifNull: ["$advancePayment", 0] }, // Default to 0 if not present
          addOnPersonsPrice: 1,
          invoice: 1,
          personName: 1,
          flavour: 1,
          productId: 1,
          extraAddedPersonsForTheatre: 1,
          cashType: 1,
          usedCouponCode: "$payment.couponCode",
          noteDescription: 1,
          oneandhalfslotPrice: 1,
          onehalfanhourExtraPersonPrice: 1,
          couponAmount: 1,
        },
      },
    ]);

    // Step 2: Retrieve the plan details using the planId from the booking
    const planId = data[0]?.planId;
    const planData = await planModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(planId),
        },
      },
      {
        $project: {
          name: 1,
          price: 1,
          offerPrice: 1,
          oneandhalfslotPrice: 1,
          image: 1,
          benefits: 1,
          theatrePriceIncluded: 1,
          productIds: 1,
        },
      },
    ]);

    // const timeString = data[0]?.time;

    // // Extract start and end times
    // const times = timeString.split(" - ");
    // const startTime = times[0];
    // const endTime = times[1];

    // // Function to convert 12-hour time format to 24-hour time format
    // function convertTo24Hour(time) {
    //   const [hourMin, period] = time.split(" ");
    //   let [hour, minute] = hourMin.split(":");
    //   hour = parseInt(hour);
    //   minute = parseInt(minute);

    //   // Convert to 24-hour format
    //   if (period === "PM" && hour !== 12) {
    //     hour += 12;
    //   } else if (period === "AM" && hour === 12) {
    //     hour = 0;
    //   }

    //   return { hour, minute };
    // }

    // // Convert both times to 24-hour format
    // const start = convertTo24Hour(startTime);
    // const end = convertTo24Hour(endTime);

    // // Calculate the difference in minutes
    // const startTotalMinutes = start.hour * 60 + start.minute;
    // const endTotalMinutes = end.hour * 60 + end.minute;

    // const durationMinutes = endTotalMinutes - startTotalMinutes;

    // const updatedPlanData = planData.map((plan) => {
    //   const durationInMinutes = 90; // You can replace this with actual logic to calculate duration

    //   // Modify the offerPrice if the duration is 90 minutes or more
    //   if (durationInMinutes == 90) {
    //     plan.offerPrice = plan.oneandhalfslotPrice; // Example: Apply 10% discount if the duration is 90 minutes or more
    //   }
    //   return plan;
    // });

    const timeString = data[0]?.time;

    // Extract start and end times
    const times = timeString.split(" - ");
    const startTime = times[0];
    const endTime = times[1];

    // Function to convert 12-hour time format to 24-hour time format
    function convertTo24Hour(time) {
      const [hourMin, period] = time.split(" ");
      let [hour, minute] = hourMin.split(":");
      hour = parseInt(hour);
      minute = parseInt(minute);

      if (period === "PM" && hour !== 12) {
        hour += 12;
      } else if (period === "AM" && hour === 12) {
        hour = 0;
      }

      return { hour, minute };
    }

    // Convert start and end times to 24-hour format
    const start = convertTo24Hour(startTime);
    const end = convertTo24Hour(endTime);

    // Calculate the duration in minutes
    const startTotalMinutes = start.hour * 60 + start.minute;
    const endTotalMinutes = end.hour * 60 + end.minute;
    const durationMinutes = endTotalMinutes - startTotalMinutes;

    // Update plan data based on the dynamic duration
    const updatedPlanData = planData.map((plan) => {
      if (durationMinutes === 90) {
        plan.offerPrice = plan.oneandhalfslotPrice;
      } else if (durationMinutes === 180) {
        plan.offerPrice = plan.offerPrice;
      } else {
        plan.offerPrice = plan.offerPrice; // Example fallback if no match
      }
      return plan;
    });

    // Step 3: Retrieve the plan details using the planId from the booking
    const theatreId = data[0]?.theatreId;
    const theatreData = await theatreModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(theatreId),
        },
      },
      {
        $project: {
          theatreId: 1,
          name: 1,
          price: 1,
          offerPrice: 1,
          image: 1,
          benefits: 1,
          maxPeople: 1,
          description: 1,
          features: 1,
          extraPerson: 1,
          extraPersonprice: 1,
          batchType: 1,
          status: 1,
          link: 1,
          oneandhalfslotPrice: 1,
          onehalfanhourExtraPersonPrice: 1,
        },
      },
    ]);

    // Step 4: Retrieve the plan details using the planId from the booking
    const occasionId = data[0]?.occasionId;
    const occasionData = await occasionModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(occasionId),
        },
      },
      {
        $project: {
          name: 1,
          image: 1,
          description: 1,
          price: 1,
          status: 1,
        },
      },
    ]);

    // Step 6: Fetch product details from the plan data
    let productData = [];
    const planProductIds = (planData[0]?.productIds || []).map((product) =>
      toObjectId(product.value)
    );

    if (planProductIds.length > 0) {
      productData = await productModel.aggregate([
        {
          $match: {
            _id: { $in: planProductIds },
          },
        },
        {
          $project: {
            name: 1,
            image: 1,
            description: 1,
            price: 1,
            status: 1,
            categoryName: 1,
          },
        },
      ]);
    } else {
      console.error("No product IDs found in plan data.");
    }

    // Retrieve product details from the plan data

    // Assuming theatreId is retrieved or known from the booking data
    const theatresId = data[0]?.theatreId;

    const slotsData = await theatreModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(theatresId),
        },
      },
      {
        $lookup: {
          from: "slots",
          localField: "_id",
          foreignField: "theatreId",
          as: "slot",
        },
      },
      {
        $unwind: {
          path: "$slot",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          timings: "$slot.timings",
        },
      },
      {
        $project: {
          _id: 1,
          theatreId: 1,
          name: 1,
          timings: 1,
        },
      },
    ]);

    // slotsData will now contain the theatre details and its associated slots
    console.log("Slots Data--------------------------------:", slotsData);

    // for selected products
    const productId = data[0]?.productId;
    const selectedProductData = await productModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(productId),
        },
      },
      {
        $project: {
          name: 1,
          image: 1,
          description: 1,
          price: 1,
          status: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Data retrived successfully",
      data,
      planData: updatedPlanData,
      theatreData,
      occasionData,
      productData,
      slotsData,

      selectedProductData,

      //staffBookingCount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// updtae booking status
exports.updatebookingstatus = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const upStore = await bookingModel.findOneAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          status: req.body.status,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (upStore) {
      return res
        .status(200)
        .json({ success: true, message: "Updated successfully" });
    } else {
      return res.status(400).json({
        success: false,
        message: "Bad request",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// completed bookings
// exports.getallcompletedbookings = async function (req, res) {
//   let condition = {};
//   const { fromDate, toDate, slotId, slotStartTime, slotEndTime, time } =
//     req.body; // Extract status from query parameters

//   var dates = req.body.logCreatedDate;

//   var singleDate = req.body.singleDate;

//   // Utility function to validate date format (YYYY-MM-DD)
//   function isValidDate(dateString) {
//     const regex = /^\d{4}-\d{2}-\d{2}$/;
//     return regex.test(dateString);
//   }

//   // //-- Handle singleDate parameter ||// for a single date to get the records on the particular day
//   if (singleDate && isValidDate(singleDate)) {
//     // Single date provided, get records for the entire day
//     condition.logCreatedDate = {
//       $gte: new Date(singleDate + "T00:00:00.000Z").toISOString(),
//       $lte: new Date(singleDate + "T23:59:59.999Z").toISOString(),
//     };
//   }

//   // Ensure dates are valid and properly formatted
//   // if (Array.isArray(dates) && dates.length > 0) {
//   //   if (dates.length > 1 && isValidDate(dates[0]) && isValidDate(dates[1])) {
//   //     condition.logCreatedDate = {
//   //       $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
//   //       $lte: new Date(dates[1] + "T23:59:59.999Z").toISOString(),
//   //     };
//   //   } else if (dates.length === 1 && isValidDate(dates[0])) {
//   //     condition.logCreatedDate = {
//   //       $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
//   //       $lte: new Date(dates[0] + "T23:59:59.999Z").toISOString(),
//   //     };
//   //   }
//   // }

//   // if (
//   //   fromDate !== "" &&
//   //   toDate !== "" &&
//   //   isValidDate(fromDate) &&
//   //   isValidDate(toDate)
//   // ) {
//   //   if (fromDate === toDate) {
//   //     // If fromDate and toDate are the same, filter for a single date
//   //     condition.logCreatedDate = {
//   //       $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
//   //       $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
//   //     };
//   //   } else {
//   //     // If fromDate and toDate are different, filter for a date range
//   //     condition.logCreatedDate = {
//   //       $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
//   //       $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
//   //     };
//   //   }
//   // }

//   // // Log the constructed logCreatedDate condition
//   // console.log(
//   //   "Constructed logCreatedDate condition:",
//   //   condition.logCreatedDate
//   // );

//   //------------------- BASED ON THE BOOKING DATE ------------------------//
//   if (fromDate && toDate && isValidDate(fromDate) && isValidDate(toDate)) {
//     if (fromDate === toDate) {
//       condition.date = {
//         $gte: fromDate,
//         $lte: fromDate,
//       };
//     } else {
//       condition.date = {
//         $gte: fromDate,
//         $lte: toDate,
//       };
//     }
//   }

//   if (slotId && slotId !== "") {
//     condition.slotId = new mongoose.Types.ObjectId(slotId);
//   }

//   condition.status = "completed";

//   console.log(condition, "condition");

//   const searchQuery = req.query.searchQuery || req.body.searchQuery || "";

//   try {
//     let pipeline = [
//       {
//         $sort: {
//           logCreatedDate: -1,
//         },
//       },
//       {
//         $lookup: {
//           from: "payments",
//           localField: "_id",
//           foreignField: "bookingId",
//           as: "payment",
//         },
//       },
//       {
//         $unwind: {
//           path: "$payment",
//           preserveNullAndEmptyArrays: true,
//         },
//       },
//       {
//         $addFields: {
//           transactionId: "$payment.transactionId",
//           transactionStatus: "$payment.transactionStatus",
//         },
//       },
//       {
//         $project: {
//           orderId: 1,
//           date: 1,
//           time: 1,
//           theatreId: 1,
//           theatreName: 1,
//           occasionId: 1,
//           occasionName: 1,
//           couponId: 1,
//           couponCode: 1,
//           couponAmount: 1,
//           planId: 1,
//           planName: 1,
//           planOfferPrice: 1,
//           slotId: 1,
//           slotDate: 1,
//           slotTime: 1,
//           theatrePrice: 1,
//           extraPersonPrice: 1,
//           gst: 1,
//           subTotal: 1,
//           totalPrice: 1,
//           userName: 1,
//           userEmail: 1,
//           userPhone: 1,
//           cancellReason: 1,
//           status: 1,
//           transactionId: 1,
//           transactionStatus: 1,
//           logCreatedDate: 1,
//         },
//       },
//     ];

//     // Add search query filter if provided
//     if (searchQuery) {
//       pipeline.push({
//         $match: {
//           $or: [
//             { theatreName: { $regex: new RegExp(searchQuery, "i") } },
//             { userName: { $regex: new RegExp(searchQuery, "i") } },
//             { userPhone: { $regex: new RegExp(searchQuery, "i") } },
//             { orderId: { $regex: new RegExp(searchQuery, "i") } },
//             { occasionName: { $regex: new RegExp(searchQuery, "i") } },
//             { status: { $regex: new RegExp(searchQuery, "i") } },
//           ],
//         },
//       });
//     }

//     pipeline.push({
//       $match: condition,
//     });

//     //slot time filter

//     if (slotStartTime && slotEndTime) {
//       condition.$expr = {
//         $and: [
//           {
//             $eq: [
//               { $arrayElemAt: [{ $split: ["$time", " / "] }, 0] },
//               slotStartTime,
//             ],
//           },
//           {
//             $eq: [
//               { $arrayElemAt: [{ $split: ["$time", " / "] }, 1] },
//               slotEndTime,
//             ],
//           },
//         ],
//       };
//     }

//     const data = await bookingModel.aggregate(pipeline);

//     let completedBookingExcel = [];
//     data.map((val) => {
//       let obj = {
//         orderId: val.orderId,
//         date: val.date,
//         time: val.time,
//         //  theatreId: val.theatreId,
//         theatreName: val.theatreName,
//         //occasionId: val.occasionId,
//         occasionName: val.occasionName,
//         couponId: val.couponId,
//         couponCode: val.couponCode,
//         //  planId: val.planId,
//         planName: val.planName,
//         planOfferPrice: val.planOfferPrice,

//         theatrePrice: val.theatrePrice,
//         extraPersonPrice: val.extraPersonPrice,
//         gst: val.gst,
//         subTotal: val.subTotal,
//         totalPrice: val.totalPrice,
//         userName: val.userName,
//         userEmail: val.userEmail,
//         userPhone: val.userPhone,
//         status: val.status,
//         couponAmount: val.couponAmount,
//         transactionId: val.transactionId,
//         transactionStatus: val.transactionStatus,
//         // logCreatedDate: val.logCreatedDate,
//         cancellReason: val.cancellReason,
//       };

//       completedBookingExcel.push(obj);
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Data retrieved successfully",
//       data,
//       completedBookingExcel,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

exports.getallcompletedbookings = async function (req, res) {
  let condition = {};
  const { fromDate, toDate, slotId, slotStartTime, slotEndTime, time } =
    req.body;

  var singleDate = req.body.singleDate;

  function isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    return regex.test(dateString);
  }

  // Handle singleDate parameter
  if (singleDate && isValidDate(singleDate)) {
    condition.logCreatedDate = {
      $gte: new Date(singleDate + "T00:00:00.000Z").toISOString(),
      $lte: new Date(singleDate + "T23:59:59.999Z").toISOString(),
    };
  }

  if (fromDate && toDate && isValidDate(fromDate) && isValidDate(toDate)) {
    condition.date = {
      $gte: fromDate,
      $lte: toDate,
    };
  }

  if (slotId && slotId !== "") {
    condition.slotId = new mongoose.Types.ObjectId(slotId);
  }

  condition.status = "completed";

  const searchQuery = req.query.searchQuery || req.body.searchQuery || "";

  try {
    let pipeline = [
      {
        $sort: {
          logCreatedDate: -1,
        },
      },
      {
        $lookup: {
          from: "payments",
          localField: "_id",
          foreignField: "bookingId",
          as: "payment",
        },
      },
      {
        $unwind: {
          path: "$payment",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          transactionId: "$payment.transactionId",
          transactionStatus: "$payment.transactionStatus",
        },
      },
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
          cancellReason: 1,
          status: 1,
          transactionId: 1,
          transactionStatus: 1,
          logCreatedDate: 1,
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

    // Slot time filter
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

    // Ensure uniqueness by grouping based on unique _id
    pipeline.push({
      $group: {
        _id: "$_id",
        orderId: { $first: "$orderId" },
        date: { $first: "$date" },
        time: { $first: "$time" },
        theatreName: { $first: "$theatreName" },
        occasionName: { $first: "$occasionName" },
        couponId: { $first: "$couponId" },
        couponCode: { $first: "$couponCode" },
        couponAmount: { $first: "$couponAmount" },
        planName: { $first: "$planName" },
        planOfferPrice: { $first: "$planOfferPrice" },
        theatrePrice: { $first: "$theatrePrice" },
        extraPersonPrice: { $first: "$extraPersonPrice" },
        gst: { $first: "$gst" },
        subTotal: { $first: "$subTotal" },
        totalPrice: { $first: "$totalPrice" },
        userName: { $first: "$userName" },
        userEmail: { $first: "$userEmail" },
        userPhone: { $first: "$userPhone" },
        status: { $first: "$status" },
        transactionId: { $first: "$transactionId" },
        transactionStatus: { $first: "$transactionStatus" },
        cancellReason: { $first: "$cancellReason" },
        logCreatedDate: { $first: "$logCreatedDate" },
      },
    });

    const data = await bookingModel.aggregate(pipeline);

    let completedBookingExcel = [];
    data.map((val) => {
      let obj = {
        orderId: val.orderId,
        date: val.date,
        time: val.time,
        theatreName: val.theatreName,
        occasionName: val.occasionName,
        couponId: val.couponId,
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
        couponAmount: val.couponAmount,
        transactionId: val.transactionId,
        transactionStatus: val.transactionStatus,
        cancellReason: val.cancellReason,
      };

      completedBookingExcel.push(obj);
    });

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      data,
      completedBookingExcel,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//cancelled bookings
exports.getallcancelledbookings = async function (req, res) {
  let condition = {};
  const { fromDate, toDate, slotId, slotStartTime, slotEndTime, time } =
    req.body; // Extract status from query parameters

  var dates = req.body.logCreatedDate;

  var singleDate = req.body.singleDate;

  // Utility function to validate date format (YYYY-MM-DD)
  function isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    return regex.test(dateString);
  }

  // //-- Handle singleDate parameter ||// for a single date to get the records on the particular day
  if (singleDate && isValidDate(singleDate)) {
    // Single date provided, get records for the entire day
    condition.logCreatedDate = {
      $gte: new Date(singleDate + "T00:00:00.000Z").toISOString(),
      $lte: new Date(singleDate + "T23:59:59.999Z").toISOString(),
    };
  }

  // Ensure dates are valid and properly formatted
  // if (Array.isArray(dates) && dates.length > 0) {
  //   if (dates.length > 1 && isValidDate(dates[0]) && isValidDate(dates[1])) {
  //     condition.logCreatedDate = {
  //       $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(dates[1] + "T23:59:59.999Z").toISOString(),
  //     };
  //   } else if (dates.length === 1 && isValidDate(dates[0])) {
  //     condition.logCreatedDate = {
  //       $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(dates[0] + "T23:59:59.999Z").toISOString(),
  //     };
  //   }
  // }

  // if (
  //   fromDate !== "" &&
  //   toDate !== "" &&
  //   isValidDate(fromDate) &&
  //   isValidDate(toDate)
  // ) {
  //   if (fromDate === toDate) {
  //     // If fromDate and toDate are the same, filter for a single date
  //     condition.logCreatedDate = {
  //       $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
  //     };
  //   } else {
  //     // If fromDate and toDate are different, filter for a date range
  //     condition.logCreatedDate = {
  //       $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
  //     };
  //   }
  // }

  // // Log the constructed logCreatedDate condition
  // console.log(
  //   "Constructed logCreatedDate condition:",
  //   condition.logCreatedDate
  // );

  //------------------- BASED ON THE BOOKING DATE ------------------------//
  if (fromDate && toDate && isValidDate(fromDate) && isValidDate(toDate)) {
    if (fromDate === toDate) {
      condition.date = {
        $gte: fromDate,
        $lte: fromDate,
      };
    } else {
      condition.date = {
        $gte: fromDate,
        $lte: toDate,
      };
    }
  }

  if (slotId && slotId !== "") {
    condition.slotId = new mongoose.Types.ObjectId(slotId);
  }

  condition.status = "cancelled";

  console.log(condition, "condition");

  const searchQuery = req.query.searchQuery || req.body.searchQuery || "";

  try {
    let pipeline = [
      {
        $sort: {
          logCreatedDate: -1,
        },
      },
      {
        $lookup: {
          from: "payments",
          localField: "_id",
          foreignField: "bookingId",
          as: "payment",
        },
      },
      {
        $unwind: {
          path: "$payment",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          transactionId: "$payment.transactionId",
          transactionStatus: "$payment.transactionStatus",
        },
      },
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

    let cancelledBookingExcel = [];
    data.map((val) => {
      let obj = {
        orderId: val.orderId,
        date: val.date,
        time: val.time,
        // theatreId: val.theatreId,
        theatreName: val.theatreName,
        // occasionId: val.occasionId,
        occasionName: val.occasionName,
        couponId: val.couponId,
        couponCode: val.couponCode,
        // planId: val.planId,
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
        // logCreatedDate: val.logCreatedDate,
        couponAmount: val.couponAmount,
        cancellReason: val.cancellReason,
      };

      cancelledBookingExcel.push(obj);
    });

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      data,
      cancelledBookingExcel,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//pending bookings
exports.getallpendingbookings = async function (req, res) {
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

  // // //-- Handle singleDate parameter ||// for a single date to get the records on the particular day
  // if (singleDate && isValidDate(singleDate)) {
  //   // Single date provided, get records for the entire day
  //   condition.logCreatedDate = {
  //     $gte: new Date(singleDate + "T00:00:00.000Z").toISOString(),
  //     $lte: new Date(singleDate + "T23:59:59.999Z").toISOString(),
  //   };
  // }

  //-- Handle singleDate parameter ||// for a single date to get the records on the particular day
  // Handle singleDate parameter
  // if (singleDate && isValidDate(singleDate)) {
  //   // Single date provided, get records for the entire day
  //   condition.date = {
  //     $gte: singleDate,
  //     $lte: singleDate,
  //   };
  // }

  // Handle singleDate parameter for records on a particular day
  if (singleDate && isValidDate(singleDate)) {
    // Single date provided, get records for the exact date
    condition.date = singleDate;
  }

  //------------------- end // for a single date to get the records on the particular day

  //////////////////////////////////////////////////////////////////////////////////////////////

  // Ensure dates are valid and properly formatted
  // if (Array.isArray(dates) && dates.length > 0) {
  //   if (dates.length > 1 && isValidDate(dates[0]) && isValidDate(dates[1])) {
  //     condition.logCreatedDate = {
  //       $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(dates[1] + "T23:59:59.999Z").toISOString(),
  //     };
  //   } else if (dates.length === 1 && isValidDate(dates[0])) {
  //     condition.logCreatedDate = {
  //       $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(dates[0] + "T23:59:59.999Z").toISOString(),
  //     };
  //   }
  // }

  // if (
  //   fromDate !== "" &&
  //   toDate !== "" &&
  //   isValidDate(fromDate) &&
  //   isValidDate(toDate)
  // ) {
  //   if (fromDate === toDate) {
  //     // If fromDate and toDate are the same, filter for a single date
  //     condition.logCreatedDate = {
  //       $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
  //     };
  //   } else {
  //     // If fromDate and toDate are different, filter for a date range
  //     condition.logCreatedDate = {
  //       $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
  //       $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
  //     };
  //   }
  // }

  //------------------- BASED ON THE BOOKING DATE ------------------------//
  // if (fromDate && toDate && isValidDate(fromDate) && isValidDate(toDate)) {
  //   if (fromDate === toDate) {
  //     condition.date = {
  //       $gte: fromDate,
  //       $lte: fromDate,
  //     };
  //   } else {
  //     condition.date = {
  //       $gte: fromDate,
  //       $lte: toDate,
  //     };
  //   }
  // }

  // condition.$or = [
  //   { status: "pending" },
  //   { status: "payment-initiated" }
  // ];

  condition.$and = [
    {
      $or: [
        { status: "pending" },
        // { status: "payment-initiated" }
        { status: "payment-intiated" },
      ],
    },
  ];

  console.log(condition, "condition");

  const searchQuery = req.query.searchQuery || req.body.searchQuery || "";

  try {
    let pipeline = [
      {
        $sort: {
          logCreatedDate: -1,
        },
      },
      {
        $lookup: {
          from: "payments",
          localField: "_id",
          foreignField: "bookingId",
          as: "payment",
        },
      },
      {
        $unwind: {
          path: "$payment",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          transactionId: "$payment.transactionId",
          transactionStatus: "$payment.transactionStatus",
        },
      },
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

    let pendingBookingExcel = [];

    let productsListExcell = [];

    data.map((val) => {
      let obj = {
        orderId: val.orderId,
        date: val.date,
        time: val.time,
        // theatreId: val.theatreId,
        theatreName: val.theatreName,
        // occasionId: val.occasionId,
        occasionName: val.occasionName,
        //couponId: val.couponId,
        couponCode: val.couponCode,
        // planId: val.planId,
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
        //  logCreatedDate: val.logCreatedDate,
        couponAmount: val.couponAmount,
      };

      pendingBookingExcel.push(obj);
    });

    //to get all the products in the by based on the fromDate to toDate regarding to get all in once (together)
    // Process each booking
    // await Promise.all(
    //   data.map(async (val) => {
    //     if (val.type === "combo") {
    //       // Fetch the plan document
    //       const planId = new mongoose.Types.ObjectId(val.planId);
    //       try {
    //         const plan = await planModel.findById(planId).lean();

    //         if (plan && plan.productIds && plan.productIds.length > 0) {
    //           // Map productIds to product names
    //           const products = plan.productIds.map((product) => ({
    //             orderId: val.orderId,
    //             productName: product.label, // Assuming label is the product's name
    //             productQuantity: 1, // Adjust quantity as needed
    //           }));
    //           productsListExcell.push(...products);
    //         }
    //       } catch (error) {
    //         console.error("Error fetching plan:", error);
    //       }
    //     } else if (val.products && val.products.length > 0) {
    //       val.products.forEach((product) => {
    //         console.log(product);
    //         let productObj = {
    //           orderId: val.orderId,
    //           productName: product.name,
    //           productQuantity:
    //             product.type == "cake"
    //               ? product.quantity == "500"
    //                 ? "500 GMS"
    //                 : product.quantity + "KGS"
    //               : product.quantity,
    //         };

    //         productsListExcell.push(productObj);
    //       });
    //     }
    //   })
    // );
    //evening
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
          productsListExcell.push({
            orderId: val.orderId,
            products: productList,
          });
        }
      })
    );

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      data,
      pendingBookingExcel,
      productsListExcell,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get gst
exports.getgst = async function (req, res) {
  try {
    const bookings = await bookingModel.find({}, "gst"); // Fetching only the 'gst' field

    res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//update note description
exports.updatebookingnotedescription = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const noteDesc = await bookingModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          noteDescription: req.body.noteDescription,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (noteDesc) {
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

//get all addon products for new addon

//date:4thoct
// exports.getalladdonsandprodutsbycategoryIdanddate = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     let condition = {};
//     const singleDate = req.body.singleDate;

//     // Utility function to validate date format (YYYY-MM-DD)
//     function isValidDate(dateString) {
//       const regex = /^\d{4}-\d{2}-\d{2}$/;
//       return regex.test(dateString);
//     }

//     // Handle singleDate parameter for records on a particular day
//     if (singleDate && isValidDate(singleDate)) {
//       condition.date = singleDate;
//     }

//     // Fetch the products that belong to the specified categoryId
//     const categories = await categoryModel.aggregate([
//       {
//         $match: { _id: new mongoose.Types.ObjectId(req.body.categoryId) }, // Cast categoryId to ObjectId
//       },
//       {
//         $lookup: {
//           from: "products",
//           localField: "_id",
//           foreignField: "categoryId",
//           as: "products",
//         },
//       },
//       {
//         $project: {
//           _id: 0,
//           productId: "$products._id", // Get only product IDs under the category
//         },
//       },
//     ]);

//     const categoryProductIds = categories.flatMap((category) =>
//       category.productId.map((id) => id.toString())
//     ); // Flatten and convert product IDs to strings

//     console.log(categoryProductIds, "categoryProductIds");
//     let pipeline = [
//       {
//         $match: condition, // Match based on date condition if provided
//       },
//       {
//         $project: {
//           orderId: 1,
//           date: 1,
//           products: 1, // Include products field for filtering
//         },
//       },
//     ];

//     const data = await bookingModel.aggregate(pipeline);

//     // Map over the bookings and only include products that match the category's products
//     const mappedData = data
//       .map((booking) => {
//         // Filter products that match the productIds in the category
//         const productsInfo = booking.products
//           .filter((product) => {
//             console.log(product, "product");
//             return categoryProductIds.some(
//               (ctpds) => product._id.toString() == ctpds
//             ); // Check if product is in the category
//           })
//           .map((product) => ({
//             orderId: booking.orderId,
//             type: product.type,
//             productId: product._id, // Product ID
//             productName: product.name, // Product name
//             productPrice: product.price, // Product price
//             productQuantity:
//               product.type == "cake"
//                 ? product.quantity == "500"
//                   ? "500 gms"
//                   : product.quantity + "kgs"
//                 : "1", // Product quantity
//           }));

//         // Return only if there are matched products, otherwise skip
//         return productsInfo.length > 0
//           ? { orderId: booking.orderId, products: productsInfo }
//           : null;
//       })
//       .filter(Boolean); // Remove any null or undefined results

//     // Return the filtered data
//     res.status(200).json({ success: true, data: mappedData });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

//06-11-2024 evening
exports.getalladdonsandprodutsbycategoryIdanddate = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    let condition = {};
    const singleDate = req.body.singleDate;
    const categoryId = req.body.categoryId;

    // Utility function to validate date format (YYYY-MM-DD)
    function isValidDate(dateString) {
      const regex = /^\d{4}-\d{2}-\d{2}$/;
      return regex.test(dateString);
    }
    const status = req.body.status;

    // Handle singleDate parameter for records on a particular day
    if (singleDate && isValidDate(singleDate)) {
      condition.date = singleDate;
    }

    // If status is provided in the request body, add it to the condition
    if (status && status !== "") {
      condition.status = status; // Match based on status
    }

    // Fetch the products that belong to the specified categoryId if categoryId is provided
    let categoryProductIds = [];

    if (categoryId && categoryId !== "") {
      const categories = await categoryModel.aggregate([
        {
          $match: { _id: new mongoose.Types.ObjectId(categoryId) }, // Cast categoryId to ObjectId
        },
        {
          $lookup: {
            from: "products",
            localField: "_id",
            foreignField: "categoryId",
            as: "products",
          },
        },
        {
          $project: {
            _id: 0,
            productId: "$products._id", // Get only product IDs under the category
          },
        },
      ]);

      categoryProductIds = categories.flatMap((category) =>
        category.productId.map((id) => id.toString())
      ); // Flatten and convert product IDs to strings
    }

    console.log(categoryProductIds, "categoryProductIds");

    let pipeline = [
      {
        $match: condition, // Match based on date condition if provided
      },
      {
        $project: {
          orderId: 1,
          date: 1,
          products: 1, // Include products field for filtering
        },
      },
    ];

    const data = await bookingModel.aggregate(pipeline);

    // Map over the bookings and only include products that match the category's products
    const mappedData = data
      .map((booking) => {
        // Filter products that match the productIds in the category
        const productsInfo = booking.products
          .filter((product) => {
            console.log(product, "product");
            // If categoryProductIds is empty, include all products
            return (
              categoryProductIds.length === 0 ||
              categoryProductIds.some(
                (ctpds) => product._id.toString() == ctpds
              )
            ); // Check if product is in the category
          })
          .map((product) => ({
            orderId: booking.orderId,
            type: product.type,
            productId: product._id, // Product ID
            productName: product.name, // Product name
            productPrice: product.price, // Product price
            productQuantity:
              product.type == "cake"
                ? product.quantity == "500"
                  ? "500 gms"
                  : product.quantity + "kgs"
                : "1", // Product quantity
          }));

        // Return only if there are matched products, otherwise skip
        return productsInfo.length > 0
          ? { orderId: booking.orderId, products: productsInfo }
          : null;
      })
      .filter(Boolean); // Remove any null or undefined results

    // Return the filtered data
    res.status(200).json({ success: true, data: mappedData });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//date:4th oct while payment api hitting
// transactionStatus: {
//   type: String,
//   enum: ["pending", "completed", "cancelled","payment-intiated","payment-completed"],
//   default: "pending",
// },

exports.updatetransacrionstatusinthebooking = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const noteDesc = await bookingModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          transactionStatus: "payment-intiated",
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (noteDesc) {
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
