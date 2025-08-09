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
const Order = require("../../model/order");
const OrderedProducts = require("../../model/orderedProducts");
const {generateInvoicePDF} = require("../../utils/invoiceGenerator")
const ObjectId = mongoose.Types.ObjectId;
const posordersModel = require("../../model/order");
const PDFDocument = require('pdfkit');
const fs = require('fs');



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
          extraAddedPersons: 1,  // Include extraAddedPersons in the projection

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


// GET BOOKINGS FOR A SPECIFIC DATE (e.g., 2025-05-17)
exports.getTodaysBookings = async function (req, res) {
  try {
    const targetDate = "2025-05-17"; // Change this if needed

    const condition = {
      date: targetDate,
    };

    let pipeline = [
      { $match: condition },
      { $sort: { logCreatedDate: -1 } },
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
          extraAddedPersons: 1,
        },
      },
    ];

    const data = await bookingModel.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      message: "Bookings for the selected date retrieved successfully",
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};




// GET PENDING BOOKINGS COUNT
exports.getPendingBookingsCount = async function (req, res) {
  try {
    const pendingCount = await bookingModel.countDocuments({ status: "pending" });

    return res.status(200).json({
      success: true,
      message: "Pending bookings count retrieved successfully",
      count: pendingCount,
    });
  } catch (err) {
    console.error("Error fetching pending bookings count:", err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving count",
    });
  }
};


// GET BOOKING_CONFIRMED BOOKINGS COUNT
exports.getConfirmedBookingsCount = async function (req, res) {
  try {
    const confirmedCount = await bookingModel.countDocuments({ status: "booking-confirmed" });

    return res.status(200).json({
      success: true,
      message: "Confirmed bookings count retrieved successfully",
      count: confirmedCount,
    });
  } catch (err) {
    console.error("Error fetching confirmed bookings count:", err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving count",
    });
  }
};


// Controller for getting the cancelled bookings count
exports.getallcancelledbookingsCount = async function (req, res) {
  try {
    // Query for cancelled bookings - assuming status for cancelled bookings is 'cancelled'
    const cancelledBookingsCount = await bookingModel.countDocuments({
      status: "cancelled",
    });

    // Respond with the count
    return res.status(200).json({
      success: true,
      message: "Cancelled bookings count retrieved successfully",
      count: cancelledBookingsCount,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching cancelled bookings count",
    });
  }
};



// Controller for getting the completed bookings count
exports.getallcompletedbookingsCount = async function (req, res) {
  try {
    // Query for completed bookings - assuming status for completed bookings is 'completed'
    const completedBookingsCount = await bookingModel.countDocuments({
      status: "completed",
    });

    // Respond with the count
    return res.status(200).json({
      success: true,
      message: "Completed bookings count retrieved successfully",
      count: completedBookingsCount,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching completed bookings count",
    });
  }
};



exports.addQuery = async (req, res) => {
  const { bookingId, query } = req.body;

  if (!bookingId || !query) {
    return res.status(400).json({
      success: false,
      message: "Booking ID and Query are required",
    });
  }

  try {
    // Find the booking by ID
    const booking = await bookingModel.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Push the new query into the queries array
    booking.queries.push({
      query: query,
      createdAt: new Date(),
    });

    // Save the updated booking document
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Query successfully added to the booking",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Error saving the query",
    });
  }
};





//get most booked theater
exports.getMostBookedTheatre = async function (req, res) {
  try {
    const result = await bookingModel.aggregate([
      {
        $addFields: {
          month: { $month: { $toDate: "$logCreatedDate" } },
          year: { $year: { $toDate: "$logCreatedDate" } },
          revenue: { $ifNull: ["$totalPrice", 0] }, // ✅ Using totalPrice now
        },
      },
      {
        $group: {
          _id: {
            month: "$month",
            year: "$year",
            theatreId: "$theatreId",
            theatreName: "$theatreName",
          },
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: "$revenue" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
          totalBookings: -1,
        },
      },
      {
        $group: {
          _id: {
            year: "$_id.year",
            month: "$_id.month",
          },
          topTheatre: {
            $first: {
              theatreId: "$_id.theatreId",
              theatreName: "$_id.theatreName",
              totalBookings: "$totalBookings",
              totalRevenue: "$totalRevenue",
            },
          },
        },
      },
      {
        $addFields: {
          monthNames: [
            "", "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
          ],
        },
      },
      {
        $addFields: {
          monthName: { $arrayElemAt: ["$monthNames", "$_id.month"] },
        },
      },
      {
        $project: {
          _id: 0,
          month: "$_id.month",
          monthName: 1,
          year: "$_id.year",
          theatreId: "$topTheatre.theatreId",
          theatreName: "$topTheatre.theatreName",
          totalBookings: "$topTheatre.totalBookings",
          totalRevenue: "$topTheatre.totalRevenue",
        },
      },
      {
        $sort: { year: -1, month: -1 },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Monthly top theatres fetched successfully",
      data: result,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Server error while fetching monthly top theatres",
    });
  }
};


exports.getMostDemandedCakes = async function (req, res) {
  try {
    const result = await bookingModel.aggregate([
      {
        $unwind: "$products"
      },
      {
        $match: {
          "products.type": "cake"
        }
      },
      {
        $addFields: {
          month: { $month: { $toDate: "$logCreatedDate" } },
          year: { $year: { $toDate: "$logCreatedDate" } }
        }
      },
      {
        $group: {
          _id: {
            month: "$month",
            year: "$year",
            cakeId: "$products._id",
            cakeName: "$products.name",
            cakePrice: "$products.price"
          },
          totalRevenue: { $sum: "$products.price" },
          bookings: { $addToSet: "$_id" } // count unique bookings
        }
      },
      {
        $addFields: {
          totalBookings: { $size: "$bookings" }
        }
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
          totalRevenue: -1
        }
      },
      {
        $group: {
          _id: {
            year: "$_id.year",
            month: "$_id.month"
          },
          topCake: {
            $first: {
              cakeId: "$_id.cakeId",
              cakeName: "$_id.cakeName",
              cakePrice: "$_id.cakePrice",
              totalRevenue: "$totalRevenue",
              totalBookings: "$totalBookings"
            }
          }
        }
      },
      {
        $addFields: {
          monthNames: [
            "", "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
          ]
        }
      },
      {
        $addFields: {
          monthName: { $arrayElemAt: ["$monthNames", "$_id.month"] }
        }
      },
      {
        $project: {
          _id: 0,
          month: "$_id.month",
          monthName: 1,
          year: "$_id.year",
          cakeId: "$topCake.cakeId",
          cakeName: "$topCake.cakeName",
          cakePrice: "$topCake.cakePrice",
          totalRevenue: "$topCake.totalRevenue",
          totalBookings: "$topCake.totalBookings"
        }
      },
      {
        $sort: { year: -1, month: -1 }
      }
    ]);

    return res.status(200).json({
      success: true,
      message: "Most demanded cakes by revenue and bookings fetched",
      data: result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching most demanded cakes"
    });
  }
};




exports.generateInvoice = async (req, res) => {
  try {
    const { bookingId } = req.params;

    // Fetch booking info
    const booking = await bookingModel.findById(bookingId).lean();

    if (!booking) {
      console.warn(`Booking not found: ${bookingId}`);
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Fetch POS order data
    const posOrder = await Order.findOne({ bookingId }).lean();

    // Fetch ordered products (if POS order exists)
    const orderedProducts = posOrder
      ? await OrderedProducts.find({ orderId: posOrder._id }).lean()
      : [];

    // 🔍 Log booking and order data
    console.log('Generating Invoice PDF with following data:');
    console.log('Booking ID:', bookingId);
    console.log('Order ID:', booking?.orderId || 'N/A');
    console.log('Booking Details:', {
      userName: booking.userName,
      userEmail: booking.userEmail,
      userPhone: booking.userPhone,
      theatreName: booking.theatreName,
      time: booking.time,
      noOfPersons: booking.noOfPersons,
      totalPrice: booking.totalPrice,
      advancePayment: booking.advancePayment,
      status: booking.status,
    });
    console.log('POS Order:', posOrder || 'No POS Order found');
    console.log('Ordered Products:', orderedProducts.length ? orderedProducts : 'No ordered products');

    // Calculate the total price of ordered products
    const orderedProductsTotal = orderedProducts.reduce(
      (acc, product) => acc + (product.totalprice || 0),
      0
    );

    // Update booking's totalPrice (including ordered products)
    booking.totalPrice += orderedProductsTotal;

    // Generate invoice PDF
    const pdfBuffer = await generateInvoicePDF({ booking, posOrder, orderedProducts });

    // Set PDF response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${booking.orderId || bookingId}_invoice.pdf`
    );

    // Send the PDF
    res.end(pdfBuffer);
  } catch (error) {
    console.error('Error generating invoice:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};




// GET SINGLE BOOKING BY bookingId
exports.getsinglebooking = async function (req, res) {
  const { bookingId } = req.params; // Get bookingId from the URL parameters
  const { searchQuery } = req.query || req.body; // Optional search query (if needed)

  try {
    // Pipeline for aggregation
    let pipeline = [
      {
        $match: { _id: new mongoose.Types.ObjectId(bookingId) }, // Match by bookingId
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
    ];

    // Optional search query filter if provided (you can adjust if needed for more flexibility)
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

    const data = await bookingModel.aggregate(pipeline);

    if (data.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Return the full booking data without restricting specific fields
    return res
      .status(200)
      .json({ success: true, message: "Booking data retrieved successfully", data: data[0] });

  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: "Something went wrong" });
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
          totalExtraPersonPrice: { $ifNull: ["$totalExtraPersonPrice", 0] },  // Default to 0 if not present
          extraAddedPersons: { $ifNull: ["$extraAddedPersons", 0] },  // Default to 0 if not present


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
          extraAddedPersons: 1,
          totalExtraPersonPrice: 1,  // Include totalExtraPersonPrice in the projection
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




// Controller to update the booking time
exports.updateTimeController = async function (req, res) {
  try {
    const { bookingId } = req.params;
    const { newTime } = req.body; // e.g., "1:00 PM - 4:00 PM"

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const requestedDate = booking.date?.trim();
    const requestedTime = newTime?.trim();

    // Log check
    console.log("Checking for time conflicts on:", requestedDate, requestedTime);

    // Find bookings on same date with new time (excluding current one)
    const conflictingBookings = await bookingModel.find({
      date: requestedDate,
      time: requestedTime,
      _id: { $ne: bookingId },
    });

    if (conflictingBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: "The selected time slot on this date is already booked. Please choose a different time.",
        conflictingBookings,
      });
    }

    // If time slot is available, update the booking
    booking.time = requestedTime;
    booking.logModifiedDate = logDate;
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Time updated successfully",
      booking,
    });
  } catch (err) {
    console.error("Error updating booking time:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }

};


exports.updateBookingDateController = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { newDate } = req.body; // Format: "YYYY-MM-DD"

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const requestedTime = booking.time?.trim();
    const requestedDate = newDate?.trim();

    // Log check
    console.log("Checking for conflicts on:", requestedDate, requestedTime);

    // Find all bookings on same date and time except the current booking
    const existingBookings = await bookingModel.find({
      date: requestedDate,
      time: requestedTime,
      _id: { $ne: bookingId },
    });

    if (existingBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: "The selected date with the same time slot is already booked. Please choose another date or time.",
        conflictingBookings: existingBookings, // sending all conflicting bookings
      });
    }

    // No conflict, proceed with update
    booking.date = requestedDate;
    booking.logModifiedDate = logDate;
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Date updated successfully",
      booking,
    });
  } catch (err) {
    console.error("Error updating booking date:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};



// PUT /api/bookings/:bookingId/occasion
exports.updateBookingOccasion = async (req, res) => {
  const { bookingId } = req.params;
  const { occasionId } = req.body;

  try {
    // Booking ko find karna aur occasionId ko populate karna
    const booking = await bookingModel.findById(bookingId).populate('occasionId');

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Occasion ki details update karna
    booking.occasionId = occasionId;
    booking.occasionName = booking.occasionId.name;  // Occasion ka name
    booking.occasionPrice = booking.occasionId.price;  // Occasion ka price

    // Save the updated booking
    await booking.save();

    res.status(200).json({
      message: "Occasion updated successfully",
      booking
    });
  } catch (error) {
    console.error("Error updating occasion:", error);
    res.status(500).json({ error: "Server error" });
  }
};



// PUT /api/bookings/:bookingId/plan
exports.updateBookingPlan = async (req, res) => {
  const { bookingId } = req.params;
  const { planId } = req.body;

  try {
    // Booking ko find karna aur planId ko populate karna
    const booking = await bookingModel.findById(bookingId).populate('planId');

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Plan ki details update karna
    booking.planId = planId;

    // Plan details populate karne ke liye pehle fetch karo
    const selectedPlan = await planModel.findById(planId);

    if (!selectedPlan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    booking.planName = selectedPlan.name;
    booking.planPrice = selectedPlan.price;

    // Save the updated booking
    await booking.save();

    res.status(200).json({
      message: "Plan updated successfully",
      booking
    });
  } catch (error) {
    console.error("Error updating plan:", error);
    res.status(500).json({ error: "Server error" });
  }
};


exports.updateBookingTheater = async (req, res) => {
  const { bookingId } = req.params;
  const { theatreId } = req.body;

  try {
    // 1. Find the booking
    const booking = await bookingModel.findById(bookingId).populate('theatreId');

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // 2. Find the new theater
    const selectedTheater = await theatreModel.findById(theatreId);

    if (!selectedTheater) {
      return res.status(404).json({ message: "Theater not found" });
    }

    // Update the booking with selected theater details
    booking.theatreId = theatreId;
    booking.theatreName = selectedTheater.name;
    booking.theatrePrice = selectedTheater.price;
    booking.theatreBatchType = selectedTheater.batchType; // Add any other fields that need to be updated
    booking.extraPersonPrice = selectedTheater.extraPersonprice;
    booking.theatreImage = selectedTheater.image; // Add the image field to be updated

    // 4. Save the updated booking
    await booking.save();

    res.status(200).json({
      message: "Theater updated successfully",
      booking
    });
  } catch (error) {
    console.error("Error updating theater:", error);
    res.status(500).json({ error: "Server error" });
  }
};

//update booking status
exports.updateBookingStatuss = async (req, res) => {
  const { bookingId } = req.params;
  const { status } = req.body; // Assuming status will be passed in the request body

  try {
    // 1. Find the booking
    const booking = await bookingModel.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // 2. Update the booking status
    booking.status = status; // Update the status with the new value passed in the request body

    // 3. Save the updated booking
    await booking.save();

    res.status(200).json({
      message: "Booking status updated successfully",
      booking
    });
  } catch (error) {
    console.error("Error updating booking status:", error);
    res.status(500).json({ error: "Server error" });
  }
};




//update booking products
// PUT /api/bookings/:bookingId/products
// PUT /api/bookings/:bookingId/products
exports.updateBookingProducts = async (req, res) => {
  const { bookingId } = req.params;
  const { products } = req.body; // Array of { _id, quantity }

  try {
    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Clone existing products
    let updatedProducts = [...booking.products];

    // Loop through each product in the request body
    for (let item of products) {
      const foundProduct = await productModel.findById(item._id);
      if (!foundProduct) continue;

      const index = updatedProducts.findIndex(
        (p) => p._id.toString() === item._id.toString()
      );

      const price = parseFloat(foundProduct.price) || 0;
      const isCake = foundProduct.type === "cake";
      const quantity = item.quantity;
      const totalPrice = isCake
        ? price * (quantity / 500)
        : price * quantity;

      if (index !== -1) {
        // If the product exists, update it
        updatedProducts[index].quantity = quantity;
        updatedProducts[index].price = price;
        updatedProducts[index].totalPrice = totalPrice;
        updatedProducts[index].type = foundProduct.type;
      } else {
        // If the product doesn't exist, add it
        updatedProducts.push({
          _id: foundProduct._id,
          quantity,
          price,
          totalPrice,
          type: foundProduct.type,
        });
      }
    }

    // Recalculate product total after updating the products
    const productTotal = updatedProducts.reduce((sum, p) => {
      const unitPrice = parseFloat(p.price) || 0;
      const quantity = p.quantity || 0;

      if (p.type === "cake") {
        return sum + (p.totalPrice || unitPrice * (quantity / 500));
      } else {
        return sum + (p.totalPrice || unitPrice * quantity);
      }
    }, 0);

    // Add other charges like theatre, occasion, and extra persons
    const theatreCharge = booking.theatrePrice || 0;
    const occasionCharge = booking.occasionPrice || 0;
    const extraPersons =
      (booking.extraAddedPersonsForTheatre || 0) *
      (booking.extraPersonPrice || 0);

    // Calculate the new subTotal and totalPrice
    const subTotal = productTotal + theatreCharge + occasionCharge + extraPersons;

    // Update the booking with the new products and prices
    booking.products = updatedProducts;
    booking.markModified("products");

    booking.subTotal = subTotal;
    booking.totalPrice = subTotal;

    // Save the updated booking
    await booking.save();

    return res.status(200).json({
      message: "Products updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Error updating products:", error);
    return res.status(500).json({ message: "Server error" });
  }
};



// PUT /api/bookings/:bookingId/type
exports.updateBookingType = async (req, res) => {
  const { bookingId } = req.params;
  const { type } = req.body;

  try {
    // Find the booking by ID
    const booking = await bookingModel.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Update the type
    booking.type = type;

    // Save the updated booking
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking type updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Error updating booking type:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};



exports.removeBooking = async function (req, res) {
  try {
    const { bookingId } = req.body; // Extract the bookingId from the request body

    // Check if the bookingId is provided
    if (!bookingId) {
      return res.status(400).json({ success: false, message: "Booking ID is required." });
    }

    // Step 1: Delete the booking document from the booking collection
    const booking = await bookingModel.findByIdAndDelete(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    // Step 2: Optionally, delete related payment records
    await paymentModel.deleteMany({ bookingId });

    // Step 3: Optionally, delete related product records (if required)
    await productModel.updateMany(
      { bookingId },
      { $pull: { bookings: bookingId } }
    );

    // Step 4: Optionally, delete related theatre or slot data if necessary
    // (Be careful with cascading deletes if the data is critical)

    // Return success response
    return res.status(200).json({
      success: true,
      message: "Booking removed successfully.",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
};


exports.getBookingsByDate = async function (req, res) {
  try {
    const { date, theatreName } = req.body; // Extract date and theatreName from the request body

    // Validate the provided date
    if (!date) {
      return res.status(400).json({ success: false, message: "Date is required." });
    }

    // Ensure the date is in the correct format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({ success: false, message: "Invalid date format. Use YYYY-MM-DD." });
    }

    // Query to find bookings that match the exact date and theatreName
    const query = { date: date };
    if (theatreName) {
      query.theatreName = theatreName; // Include theatreName filter if provided
    }

    // Query the database to find bookings that match the filters
    const bookings = await bookingModel.find(query);

    if (bookings.length === 0) {
      return res.status(404).json({ success: false, message: "No bookings found for this date and theatre." });
    }

    return res.status(200).json({
      success: true,
      message: "Bookings fetched successfully.",
      data: bookings,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
};




