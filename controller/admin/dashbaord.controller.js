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
const ObjectId = mongoose.Types.ObjectId;
const posordersModel = require("../../model/order");
const fs = require('fs');
const puppeteer = require('puppeteer');
const NotificationModel = require("../../model/NotificationModel");
const Stock = require("../../model/stock");
const foodProductModel = require("../../model/foodProduct");
const Blog = require("../../model/Blog");
const Banner = require("../../model/Banner");
const staffModel = require("../../model/staff");
const departmentModel = require("../../model/department");
const serviceModel = require("../../model/services");
const RedeemAmount = require('../../model/RedeemAmount');




// dashboard.js - Updated Controller
exports.getdashboard = async function (req, res) {
  try {
    const { type, fromDate, toDate } = req.body;
    const now = new Date();

    // ------------------------
    // Date Helpers
    // ------------------------
    const startOfToday = new Date(now); startOfToday.setHours(0,0,0,0);
    const endOfToday = new Date(now); endOfToday.setHours(23,59,59,999);

    const startOfWeek = new Date(now); startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); startOfWeek.setHours(0,0,0,0);
    const startOfLastWeek = new Date(startOfWeek); startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
    const endOfLastWeek = new Date(startOfWeek); endOfLastWeek.setMilliseconds(-1);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23,59,59);

    // ------------------------
    // Parallel Counts
    // ------------------------
    const [
      theatres, occasions, staff, departments, services,
      pendingBookingCount, bookingConfirmedCount, completedBookingCount, cancelledBookingCount,
      latestBookings
    ] = await Promise.all([
      theatreModel.countDocuments(),
      occasionModel.countDocuments(),
      staffModel.countDocuments(),
      departmentModel.countDocuments(),
      serviceModel.countDocuments(),
      bookingModel.countDocuments({ status: "pending" }),
      bookingModel.countDocuments({ status: "booking-confirmed" }),
      bookingModel.countDocuments({ status: "completed" }),
      bookingModel.countDocuments({ status: "cancelled" }),
      bookingModel.aggregate([
        { $project: { orderId:1,date:1,time:1,userName:1,userEmail:1,userPhone:1,status:1,logCreatedDate:1,theatreName:1,bookingSource:1 } },
        { $sort: { logCreatedDate:-1 } },
        { $limit: 10 }
      ])
    ]);

    const bookings = pendingBookingCount + bookingConfirmedCount + completedBookingCount + cancelledBookingCount;

    // ------------------------
    // Aggregate Completed Bookings Amount
    // ------------------------
    const [bookingsStats, posStats] = await Promise.all([
      bookingModel.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id:null, totalAmount: { $sum: "$totalPrice" }, totalCount: { $sum: 1 } } }
      ]),
      posordersModel.aggregate([
        { $group: { _id:null, totalAmount: { $sum: "$totalAmount" } } }
      ])
    ]);

    const amount = bookingsStats[0]?.totalAmount || 0;
    const posAmount = posStats[0]?.totalAmount || 0;

    // ------------------------
    // Helper for Date-Based Stats
    // ------------------------
    const getStats = async (start,end) => {
      const data = await bookingModel.aggregate([
        { $match: { status: "completed" } },
        { $addFields: { bookingDate: { $toDate: "$date" }, price: { $toDouble: "$totalPrice" } } },
        { $match: { bookingDate: { $gte:start,$lte:end } } },
        { $group: { _id:null, bookings:{ $sum:1 }, amount:{ $sum:"$price" }, details:{ $push:{ orderId:"$orderId",date:"$date",totalPrice:"$price",theatreName:"$theatreName" } } } }
      ]);

      return { bookings:data[0]?.bookings||0, amount:Math.round(data[0]?.amount||0), details:data[0]?.details||[] };
    };

    // Get stats for predefined filters
    const [today, thisWeek, lastWeek, thisMonth, lastMonth] = await Promise.all([
      getStats(startOfToday,endOfToday),
      getStats(startOfWeek,endOfToday),
      getStats(startOfLastWeek,endOfLastWeek),
      getStats(startOfMonth,endOfToday),
      getStats(startOfLastMonth,endOfLastMonth)
    ]);

    // ------------------------
    // Handle Custom Date Range
    // ------------------------
    let customData = null;
    if (type === "custom" && fromDate && toDate) {
      const startCustom = new Date(fromDate);
      startCustom.setHours(0,0,0,0);
      
      const endCustom = new Date(toDate);
      endCustom.setHours(23,59,59,999);

      customData = await getStats(startCustom, endCustom);
    }

    // ------------------------
    // Final Response
    // ------------------------
    const response = {
      success:true,
      message:"Dashboard fetched successfully",

      theatres,
      occasions,

      bookings,
      pendingBookingCount,
      bookingConfirmedCount,
      completedBookingCount,
      cancelledBookingCount,

      amount: Math.floor(amount),
      posAmount: Math.floor(posAmount),

      latestBookings,

      today,
      thisWeek,
      lastWeek,
      thisMonth,
      lastMonth,

      staff,
      departments,
      services
    };

    // If custom date range was requested, include it in response
    if (customData) {
      response.bookings = customData.bookings;
      response.amount = customData.amount;
      response.customDetails = customData.details;
    }

    return res.status(200).json(response);

  } catch(err) {
    console.error(err);
    res.status(400).json({ success:false, message:"Something went wrong" });
  }
};

// Complete all booking-confirmed bookings till 31 Jan 2026
exports.completeBookingConfirmedTillJan2026 = async function (req, res) {
  try {

    // 31 Jan 2026 ka end date
    const endDate = "2026-01-31";

    console.log("Updating bookings with status 'booking-confirmed' till:", endDate);

    const result = await bookingModel.updateMany(
      {
        status: "booking-confirmed",  // 👈 correct status
        date: { $lte: endDate }       // filter by date field
      },
      {
        $set: {
          status: "completed",
          logModifiedDate: new Date()
        }
      }
    );

    return res.status(200).json({
      success: true,
      message: "All 'booking-confirmed' bookings till 31 Jan 2026 marked as completed",
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    });

  } catch (err) {
    console.error(err);
    return res.status(400).json({
      success: false,
      message: "Something went wrong"
    });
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


// GET booking-confirmed bookings count
exports.getConfirmedBookingsCount = async function (req, res) {
  try {
    // Count documents where status is exactly "booking-confirmed"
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



exports.getCakeBookings = async function (req, res) {
  try {
    // Extract the date from query params, if provided
    const { date } = req.query;

    // Build the match condition dynamically
    const matchCondition = {
      status: "booking-confirmed",
      "products.type": "cake",
    };

    // If date is provided, add it to the match filter
    if (date) {
      // Assuming your date field in the bookings collection is a string like "2025-06-06"
      // If it's stored as a Date object, you'll need to adjust this accordingly
      matchCondition.date = date;
    }

    const confirmedCakeBookings = await bookingModel.aggregate([
      {
        $match: matchCondition,
      },
      {
        $sort: {
          createdAt: -1, // Sort by latest bookings first
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Confirmed bookings (with cakes) retrieved successfully",
      count: confirmedCakeBookings.length,
      bookings: confirmedCakeBookings,
    });
  } catch (err) {
    console.error("Error fetching confirmed cake bookings:", err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving confirmed cake bookings",
    });
  }
};




exports.getProductRevenueStats = async (req, res) => {
  try {
    const { category, month, year } = req.query;

    // Date filter
    let dateFilter = {};
    if (month && year) {
      const start = new Date(`${year}-${month.padStart(2, "0")}-01T00:00:00Z`);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      dateFilter = {
        logCreatedDate: { $gte: start.toISOString(), $lt: end.toISOString() }
      };
    }

    const productMatch = {
      status: "active",
      ...(category ? { categoryName: category } : {})
    };

    const stats = await productModel.aggregate([
      { $match: productMatch },

      {
        $lookup: {
          from: "bookings",
          let: {
            productName: "$name",
            categoryName: "$categoryName"
          },
          pipeline: [
            {
              $match: {
                status: "completed",    // ✅ ONLY completed bookings
                ...dateFilter
              }
            },
            { $unwind: "$products" },

            {
              $match: {
                $expr: {
                  $eq: ["$products.name", "$$productName"]
                }
              }
            },

            {
              $project: {
                bookingId: "$_id",
                quantity: {
                  $cond: [
                    { $eq: ["$$categoryName", "cakes"] },
                    1,
                    "$products.quantity"
                  ]
                },
                price: "$products.price"
              }
            }
          ],
          as: "matchedBookings"
        }
      },

      {
        $addFields: {
          totalBookingQuantity: { $sum: "$matchedBookings.quantity" },

          totalRevenue: {
            $sum: {
              $map: {
                input: "$matchedBookings",
                as: "item",
                in: {
                  $multiply: [
                    "$$item.quantity",
                    {
                      $cond: [
                        {
                          $or: [
                            { $eq: ["$$item.price", "-"] },
                            { $not: "$$item.price" }
                          ]
                        },
                        "$price",
                        {
                          $cond: [
                            { $isNumber: "$$item.price" },
                            "$$item.price",
                            { $toDouble: "$$item.price" }
                          ]
                        }
                      ]
                    }
                  ]
                }
              }
            }
          },

          bookingCount: {
            $size: {
              $setUnion: {
                $map: {
                  input: "$matchedBookings",
                  as: "m",
                  in: "$$m.bookingId"
                }
              }
            }
          }
        }
      },

      {
        $project: {
          name: 1,
          categoryName: 1,
          price: 1,
          totalBookingQuantity: 1,
          totalRevenue: 1,
          bookingCount: 1
        }
      },

      { $sort: { totalRevenue: -1 } }
    ]);

    return res.status(200).json({
      success: true,
      message: "Product revenue stats retrieved",
      data: stats
    });

  } catch (err) {
    console.error("Error fetching product revenue stats:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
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
    // Find completed bookings and sort by latest first
    const completedBookings = await bookingModel
      .find({ status: "completed" })
      .sort({ createdAt: -1 }); // latest first

    // Count for completed bookings
    const completedBookingsCount = completedBookings.length;

    return res.status(200).json({
      success: true,
      message: "Completed bookings retrieved successfully",
      count: completedBookingsCount,
      data: completedBookings,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching completed bookings",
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





exports.getMostBookedTheatre = async function (req, res) {
  try {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1; // 1-12

    const result = await bookingModel.aggregate([
      { $match: { status: "completed" } },

      // Add month, year, revenue
      {
        $addFields: {
          month: { $month: { $toDate: "$logCreatedDate" } },
          year: { $year: { $toDate: "$logCreatedDate" } },
          revenue: { $ifNull: ["$totalPrice", 0] }
        }
      },

      // Group by month + year + theatre
      {
        $group: {
          _id: {
            month: "$month",
            year: "$year",
            theatreId: "$theatreId",
            theatreName: "$theatreName"
          },
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: "$revenue" }
        }
      },

      // Sort by month/year asc, bookings desc
      { $sort: { "_id.year": 1, "_id.month": 1, totalBookings: -1 } },

      // Lookup theatre details
      {
        $lookup: {
          from: "theatres",
          localField: "_id.theatreId",
          foreignField: "_id",
          as: "theatre"
        }
      },
      { $unwind: { path: "$theatre", preserveNullAndEmptyArrays: true } },

      // Lookup address
      {
        $lookup: {
          from: "addresses",
          localField: "theatre.address",
          foreignField: "_id",
          as: "address"
        }
      },
      { $unwind: { path: "$address", preserveNullAndEmptyArrays: true } },

      // Project final fields
      {
        $project: {
          _id: 0,
          month: "$_id.month",
          year: "$_id.year",
          theatreId: "$_id.theatreId",
          theatreName: "$_id.theatreName",
          totalBookings: 1,
          totalRevenue: 1,
          addressName: "$address.name"
        }
      },

      // Final sort: year asc, month asc, bookings desc
      { $sort: { year: 1, month: 1, totalBookings: -1 } }
    ]);

    // Month names
    const monthNames = [
      "", "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    // Fill months with empty theatres if none exist
    const fullYearData = [];
    for (let m = 1; m <= currentMonth; m++) {
      const monthData = result.filter(r => r.month === m && r.year === currentYear);

      if (monthData.length) {
        monthData.forEach(r => fullYearData.push({ ...r, monthName: monthNames[m] }));
      } else {
        fullYearData.push({
          month: m,
          year: currentYear,
          monthName: monthNames[m],
          theatreId: null,
          theatreName: null,
          totalBookings: 0,
          totalRevenue: 0,
          addressName: null
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Monthly theatres (all) fetched successfully, sorted by bookings",
      data: fullYearData
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Server error while fetching monthly theatres",
    });
  }
};


exports.getMostDemandedCakes = async function (req, res) {
  try {
    const { month, year } = req.query;

    let dateFilter = {};
    if (month && year) {
      const start = new Date(`${year}-${month}-01T00:00:00Z`);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);

      dateFilter = {
        logCreatedDate: { $gte: start.toISOString(), $lt: end.toISOString() }
      };
    }

    const result = await bookingModel.aggregate([
      // ✅ Only completed bookings
      {
        $match: {
          status: "completed",
          ...dateFilter
        }
      },

      // Break products
      { $unwind: "$products" },

      // Only cake type
      {
        $match: {
          "products.type": "cake"
        }
      },

      // Add month & year
      {
        $addFields: {
          month: { $month: { $toDate: "$logCreatedDate" } },
          year: { $year: { $toDate: "$logCreatedDate" } }
        }
      },

      // Group per cake per month (NO TOP LIMIT)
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
          bookings: { $addToSet: "$_id" }
        }
      },

      // Booking count
      {
        $addFields: {
          totalBookings: { $size: "$bookings" }
        }
      },

      // Month names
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

      // Final projection
      {
        $project: {
          _id: 0,
          month: "$_id.month",
          monthName: 1,
          year: "$_id.year",
          cakeId: "$_id.cakeId",
          cakeName: "$_id.cakeName",
          cakePrice: "$_id.cakePrice",
          totalRevenue: 1,
          totalBookings: 1
        }
      },

      // Sort by year → month → revenue
      {
        $sort: { year: -1, month: -1, totalRevenue: -1 }
      }
    ]);

    return res.status(200).json({
      success: true,
      message: "All cake revenue per month fetched successfully",
      data: result
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching cake stats"
    });
  }
};






exports.generateInvoice = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { showGST = "true" } = req.query;

    const includeGST = showGST.toLowerCase() === "true";

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: 'Invalid booking ID' });
    }

    const bookingData = await bookingModel.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(bookingId) } },
      {
        $lookup: {
          from: "payments",
          localField: "_id",
          foreignField: "bookingId",
          as: "payment"
        }
      },
      {
        $unwind: {
          path: "$payment",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
          transactionId: "$payment.transactionId",
          transactionStatus: "$payment.transactionStatus",
          totalExtraPersonPrice: { $ifNull: ["$totalExtraPersonPrice", 0] },
          extraAddedPersonsForTheatre: { $ifNull: ["$extraAddedPersonsForTheatre", 0] },
          usedCouponCode: "$payment.couponCode",
          couponAmount: "$payment.couponAmount",
          offeredDiscount: { $ifNull: ["$offeredDiscount", 0] },
          showGst: { $ifNull: ["$showGst", true] },
          gstPercentage: { $ifNull: ["$gstPercentage", 18] },
          gstAmount: { $ifNull: ["$gstAmount", 0] },
          cgstAmount: { $ifNull: ["$cgstAmount", 0] },
          sgstAmount: { $ifNull: ["$sgstAmount", 0] }
        }
      },
    ]);

    if (!bookingData || bookingData.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingData[0];

    const [theatreData, occasionData, planData, posOrder, addressData] = await Promise.all([
      theatreModel.findById(booking.theatreId).lean(),
      occasionModel.findById(booking.occasionId).lean(),
      planModel.findById(booking.planId).lean(),
      Order.findOne({ bookingId }).lean(),
      theatreModel.findById(booking.theatreId)
        .populate('address')
        .lean()
        .then(theatre => theatre?.address || null)
    ]);

    const orderedProducts = posOrder
      ? await OrderedProducts.find({ orderId: posOrder._id }).lean()
      : [];

    const invoiceData = {
      booking: {
        ...booking,
        theatreName: theatreData?.name || 'N/A',
        occasionName: occasionData?.name || 'N/A',
        planName: planData?.name || 'N/A',
        extraAddedPersonsForTheatre: booking.extraAddedPersons || 0,
        totalExtraPersonPrice: booking.totalExtraPersonPrice || 0,
        offeredDiscount: booking.offeredDiscount || 0,
        showGst: booking.showGst,
        gstPercentage: booking.gstPercentage,
        gstAmount: booking.gstAmount,
        cgstAmount: booking.cgstAmount,
        sgstAmount: booking.sgstAmount
      },
      posOrder,
      orderedProducts,
      theatreData,
      occasionData,
      planData,
      addressData
    };

    const pdfBuffer = await generateInvoicePDF(invoiceData, includeGST);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=${booking.orderId || bookingId}_${includeGST ? 'with_gst' : 'without_gst'}.pdf`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Error generating invoice:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

const generateInvoicePDF = async ({
  booking,
  posOrder,
  orderedProducts,
  theatreData,
  occasionData,
  planData,
  addressData = null
}, showGST = true) => {
  let browser;
  try {
    const safeNumber = (num) => {
      const n = parseFloat(num || 0);
      return isNaN(n) ? 0 : n;
    };

    const getCompanyName = () => {
      const source = (booking.bookingSource || '').toLowerCase().trim();
      if (source.includes('carnival') || source.includes('castle')) return 'CARNIVAL CASTLE';
      if (source.includes('bingenjoy')) return 'BINGENJOY';
      return 'CARNIVAL CASTLE';
    };

    const companyName = getCompanyName();
    const theaterName = 'PRIVATE THEATRES';

    // ====================== BASE VALUES ======================
    const bookingSubTotal = safeNumber(booking.subTotal);
    const offeredDiscount = safeNumber(booking.offeredDiscount);
    const advancePayment  = safeNumber(booking.advancePayment || 0);
    const transactionId   = booking.transactionId || 'N/A';
    const cgstAmount      = safeNumber(booking.cgstAmount);
    const sgstAmount      = safeNumber(booking.sgstAmount);

    const theatrePrice      = safeNumber(theatreData?.offerPrice || theatreData?.price || booking.theatrePrice || 0);
    const occasionPrice     = safeNumber(booking.occasionPrice || 0);
    const extraPersonsCount = safeNumber(booking.extraAddedPersons || 0);
    const extraPersonsPrice = safeNumber(booking.totalExtraPersonPrice || 0);
    
    // ====================== PLAN DETAILS ======================
    const hasPlan = booking.planId && planData;
    const planOfferPrice = safeNumber(planData?.offerPrice || booking.planOfferPrice || 0);
    const planActualPrice = safeNumber(planData?.price || 0);
    const planName = planData?.name || booking.planName || 'N/A';

    // ====================== GST RATES ======================
    const gstRate  = safeNumber(booking.gstPercentage || 18);
    const cgstRate = gstRate / 2;
    const sgstRate = gstRate / 2;

    // ====================== PRODUCTS WITH QUANTITY ======================
    const bookingProducts = booking.products || [];
    let bookingProductsList = [];

    if (bookingProducts && Array.isArray(bookingProducts)) {
      bookingProductsList = bookingProducts.map(product => {
        const price   = safeNumber(product.price || 0);
        const isCake  = product.type === 'cake' || product.name?.toLowerCase().includes('cake');
        let quantity, total, displayQuantity;

        const productQuantity = safeNumber(product.quantity || 1);
        
        if (isCake) {
          quantity = productQuantity;
          if (quantity === 500) {
            total = price;
            displayQuantity = `${quantity}g`;
          } else if (quantity > 0) {
            total = price * (quantity / 500);
            displayQuantity = `${quantity}g`;
          } else {
            total = price;
            displayQuantity = '500g';
          }
        } else {
          quantity = productQuantity;
          displayQuantity = quantity;
          total = price * quantity;
        }

        return {
          name: product.name || product.productName || 'Product',
          quantity: displayQuantity,
          total,
          isCake,
          rawQuantity: quantity
        };
      });
    }

    // ====================== POS (FOOD) CALCULATIONS ======================
    let foodItems        = [];
    let foodSubTotal     = 0;
    let foodCGST         = 0;
    let foodSGST         = 0;
    let foodTotalDisplay = 0;

    if (posOrder && posOrder.products && Array.isArray(posOrder.products)) {
      foodItems = posOrder.products.map(item => {
        const price    = safeNumber(item.amount || item.price || 0);
        const quantity = safeNumber(item.quantity || 1);
        const total    = price * quantity;
        foodSubTotal  += total;
        return { name: item.stockName || 'Food Item', price, quantity, total };
      });

      if (showGST) {
        foodCGST        = (foodSubTotal * 2.5) / 100;
        foodSGST        = (foodSubTotal * 2.5) / 100;
        foodTotalDisplay = foodSubTotal + foodCGST + foodSGST;
      } else {
        foodCGST        = 0;
        foodSGST        = 0;
        foodTotalDisplay = foodSubTotal;
      }
    }

    // ====================== BOOKING TOTAL WITH GST (without discount) ======================
    const bookingTotalWithGST = bookingSubTotal + cgstAmount + sgstAmount;

    // ====================== GRAND TOTAL ======================
    let grandTotal;
    if (showGST) {
      // GST invoice: bookingTotalWithGST includes GST, foodTotalDisplay includes GST
      grandTotal = bookingTotalWithGST + foodTotalDisplay;
    } else {
      // Non-GST invoice: discount already subtracted from booking subtotal in items list
      // So effective booking total = bookingSubTotal - offeredDiscount
      const bookingTotalAfterDiscount = bookingSubTotal - offeredDiscount;
      grandTotal = bookingTotalAfterDiscount + foodTotalDisplay;
    }

    // ====================== DUE AMOUNT ======================
    let dueAmount;
    if (showGST) {
      // GST: subtract advance and discount (discount shown separately)
      dueAmount = Math.max(0, grandTotal - advancePayment - offeredDiscount);
    } else {
      // Non-GST: discount already in grandTotal, so only subtract advance
      dueAmount = Math.max(0, grandTotal - advancePayment);
    }

    const bookingDate        = new Date(booking.logCreatedDate).toLocaleDateString('en-IN');
    const bookingTime        = booking.time || 'N/A';
    const theaterAddressName = addressData?.name || 'N/A';

    // ====================== PLAN SECTION HTML ======================
    const planSectionHTML = hasPlan ? `
      <div class="dashed-divider"></div>
      <div class="section">
        <div class="section-title">PLAN DETAILS</div>
        <div class="table-row">
          <div class="col-left">Plan Name:</div>
          <div class="col-right">${planName}</div>
        </div>
        <div class="table-row">
          <div class="col-left">Plan Price:</div>
          <div class="col-right">&#8377;${planActualPrice.toFixed(2)}</div>
        </div>
        <div class="table-row">
          <div class="col-left">Offer Price:</div>
          <div class="col-right">&#8377;${planOfferPrice.toFixed(2)}</div>
        </div>
      </div>
    ` : '';

    const thermalHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${showGST ? 'GST Invoice' : 'Invoice'}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Courier New', monospace;
              font-size: 9px;
              font-weight: 700;
              width: 69mm;
              margin: 0 auto;
              padding: 1mm 2mm 1mm 2mm;
              line-height: 1.3;
              background: white;
              color: black;
            }
            .header {
              text-align: center;
              margin-bottom: 3px;
              border-bottom: 1px solid #000;
              width: 100%;
            }
            .header h1 {
              font-size: 11px;
              margin: 2px 0;
              font-weight: 900;
              text-transform: uppercase;
            }
            .header h2 {
              font-size: 9px;
              margin: 2px 0;
              font-weight: 800;
            }
            .divider {
              border-top: 1px solid #000;
              margin: 3px 0;
              width: 100%;
            }
            .dashed-divider {
              border-top: 1px dashed #000;
              margin: 3px 0;
              width: 100%;
            }
            .section {
              margin-bottom: 3px;
              width: 100%;
            }
            .section-title {
              font-weight: 900;
              margin-bottom: 2px;
              font-size: 9px;
              text-decoration: underline;
            }
            .items-header {
              display: flex;
              justify-content: space-between;
              font-weight: 900;
              margin: 3px 0;
              border-bottom: 1px solid #000;
              padding-bottom: 2px;
              width: 100%;
            }
            .item-name-header {
              width: 50%;
              text-align: left;
            }
            .item-qty-header {
              width: 25%;
              text-align: center;
            }
            .item-price-header {
              width: 25%;
              text-align: right;
            }
            .item-row {
              display: flex;
              justify-content: space-between;
              margin: 2px 0;
              width: 100%;
              font-weight: 700;
            }
            .item-name {
              width: 50%;
              word-wrap: break-word;
              padding-right: 4px;
              text-align: left;
            }
            .item-qty {
              width: 25%;
              text-align: center;
            }
            .item-price {
              width: 25%;
              text-align: right;
            }
            .food-header {
              display: flex;
              justify-content: space-between;
              font-weight: 900;
              margin: 2px 0;
              border-bottom: 1px dotted #000;
              padding-bottom: 2px;
              width: 100%;
            }
            .food-item-row {
              display: flex;
              justify-content: space-between;
              margin: 2px 0;
              width: 100%;
              font-size: 8px;
              font-weight: 700;
            }
            .food-name  { width: 40%; word-wrap: break-word; padding-right: 2px; }
            .food-qty   { width: 15%; text-align: center; }
            .food-price { width: 20%; text-align: right; }
            .food-total { width: 25%; text-align: right; }
            .table-row {
              display: flex;
              justify-content: space-between;
              margin: 2px 0;
              width: 100%;
              font-weight: 700;
            }
            .col-left {
              width: 55%;
              word-wrap: break-word;
              padding-right: 2px;
              font-weight: 700;
            }
            .col-right {
              width: 45%;
              text-align: right;
              word-wrap: break-word;
              padding-left: 2px;
              font-weight: 700;
            }
            .total-row {
              font-weight: 900 !important;
            }
            .total-row .col-left,
            .total-row .col-right {
              font-weight: 900 !important;
            }
            .footer {
              text-align: center;
              margin-top: 5px;
              font-size: 7px;
              font-weight: 700;
              border-top: 1px solid #000;
              padding-top: 3px;
              width: 100%;
            }
            .top-info-row {
              display: flex;
              justify-content: space-between;
              margin: 2px 0;
              font-size: 8px;
              font-weight: 700;
              width: 100%;
            }
            .gst-rates-row {
              display: flex;
              justify-content: space-between;
              margin: 2px 0;
              font-size: 8px;
              font-weight: 700;
              width: 100%;
            }
          </style>
        </head>
        <body>

          <!-- HEADER -->
          <div class="header">
            <h1>${companyName}</h1>
            <h1>${theaterName}</h1>
            <div class="divider"></div>
            <h2>INVOICE #${booking.orderId || 'N/A'}</h2>
            <div class="top-info-row">
              <span>Date: ${bookingDate}</span>
              <span>Time: ${bookingTime}</span>
            </div>
            <div class="top-info-row">
              <span>Source: ${booking.bookingSource || 'Carnival Castle'}</span>
              ${showGST ? '<span>GSTIN: 36AATFC2941D1ZG</span>' : ''}
            </div>
          </div>

          <!-- THEATER LOCATION -->
          <div class="dashed-divider"></div>
          <div class="section">
            <div class="section-title">THEATER LOCATION</div>
            <div class="table-row">
              <div class="col-left">Address:</div>
              <div class="col-right">${theaterAddressName}</div>
            </div>
          </div>

          <!-- CUSTOMER DETAILS -->
          <div class="dashed-divider"></div>
          <div class="section">
            <div class="section-title">CUSTOMER DETAILS</div>
            <div class="table-row">
              <div class="col-left">Name:</div>
              <div class="col-right">${booking.userName || 'N/A'}</div>
            </div>
            <div class="table-row">
              <div class="col-left">Phone:</div>
              <div class="col-right">${booking.userPhone || 'N/A'}</div>
            </div>
          </div>

          <!-- BOOKING DETAILS -->
          <div class="dashed-divider"></div>
          <div class="section">
            <div class="section-title">BOOKING DETAILS</div>
            <div class="table-row">
              <div class="col-left">Theatre:</div>
              <div class="col-right">${booking.theatreName || 'N/A'}</div>
            </div>
            <div class="table-row">
              <div class="col-left">Date:</div>
              <div class="col-right">${booking.date || 'N/A'}</div>
            </div>
            <div class="table-row">
              <div class="col-left">Persons:</div>
              <div class="col-right">${booking.noOfPersons || 0}</div>
            </div>
            ${extraPersonsCount > 0 ? `
              <div class="table-row">
                <div class="col-left">Additional Persons:</div>
                <div class="col-right">${extraPersonsCount}</div>
              </div>
              <div class="table-row">
                <div class="col-left">Extra Person Price:</div>
                <div class="col-right">&#8377;${extraPersonsPrice.toFixed(2)}</div>
              </div>
            ` : ''}
          </div>

          <!-- PLAN SECTION (if plan exists) -->
          ${planSectionHTML}

          <!-- ITEMS LIST -->
          <div class="dashed-divider"></div>
          <div class="section">
            <div class="section-title">LIST OF ITEMS</div>
            
            <!-- Header Row -->
            <div class="items-header">
              <div class="item-name-header">Item Name</div>
              <div class="item-qty-header">Qty</div>
              <div class="item-price-header">Price</div>
            </div>

            ${!hasPlan && theatrePrice > 0 ? `
              <div class="item-row">
                <div class="item-name">${booking.theatreName || 'Theatre'}</div>
                <div class="item-qty">1</div>
                <div class="item-price">&#8377;${theatrePrice.toFixed(2)}</div>
              </div>
            ` : ''}

            ${!hasPlan && occasionPrice > 0 ? `
              <div class="item-row">
                <div class="item-name">${booking.occasionName || 'Occasion'}</div>
                <div class="item-qty">1</div>
                <div class="item-price">&#8377;${occasionPrice.toFixed(2)}</div>
              </div>
            ` : ''}

            ${!hasPlan && extraPersonsPrice > 0 ? `
              <div class="item-row">
                <div class="item-name">Extra Persons</div>
                <div class="item-qty">${extraPersonsCount}</div>
                <div class="item-price">&#8377;${extraPersonsPrice.toFixed(2)}</div>
              </div>
            ` : ''}

            ${hasPlan && planOfferPrice > 0 ? `
              <div class="item-row">
                <div class="item-name">${planName} (Plan)</div>
                <div class="item-qty">1</div>
                <div class="item-price">&#8377;${planOfferPrice.toFixed(2)}</div>
              </div>
            ` : ''}

            ${bookingProductsList.map(product => {
              let displayName = product.name;
              let displayQty = product.quantity;
              return `
                <div class="item-row">
                  <div class="item-name">${displayName}</div>
                  <div class="item-qty">${displayQty}</div>
                  <div class="item-price">&#8377;${product.total.toFixed(2)}</div>
                </div>
              `;
            }).join('')}

            <div class="dashed-divider"></div>
            
            <div class="item-row total-row">
              <div class="item-name">Sub Total</div>
              <div class="item-qty"></div>
              <div class="item-price">&#8377;${bookingSubTotal.toFixed(2)}</div>
            </div>

            ${showGST && cgstAmount > 0 ? `
              <div class="item-row">
                <div class="item-name">CGST @${cgstRate}%</div>
                <div class="item-qty"></div>
                <div class="item-price">+ &#8377;${cgstAmount.toFixed(2)}</div>
              </div>
              <div class="item-row">
                <div class="item-name">SGST @${sgstRate}%</div>
                <div class="item-qty"></div>
                <div class="item-price">+ &#8377;${sgstAmount.toFixed(2)}</div>
              </div>
              <div class="item-row total-row">
                <div class="item-name">Total (with GST)</div>
                <div class="item-qty"></div>
                <div class="item-price">&#8377;${bookingTotalWithGST.toFixed(2)}</div>
              </div>
            ` : ''}

            ${offeredDiscount > 0 && !showGST ? `
              <div class="item-row">
                <div class="item-name">Discount</div>
                <div class="item-qty"></div>
                <div class="item-price">- &#8377;${offeredDiscount.toFixed(2)}</div>
              </div>
            ` : ''}
          </div>

          <!-- FOOD ITEMS -->
          ${foodItems.length > 0 ? `
            <div class="dashed-divider"></div>
            <div class="section">
              <div class="section-title">FOOD BILL</div>
              <div class="food-header">
                <div class="food-name">Item</div>
                <div class="food-qty">Qty</div>
                <div class="food-price">Price</div>
                <div class="food-total">Total</div>
              </div>
              ${foodItems.map(item => `
                <div class="food-item-row">
                  <div class="food-name">${item.name}</div>
                  <div class="food-qty">${item.quantity}</div>
                  <div class="food-price">&#8377;${item.price.toFixed(2)}</div>
                  <div class="food-total">&#8377;${item.total.toFixed(2)}</div>
                </div>
              `).join('')}
              <div class="table-row total-row">
                <div class="col-left">Subtotal</div>
                <div class="col-right">&#8377;${foodSubTotal.toFixed(2)}</div>
              </div>
              ${showGST ? `
                <div class="table-row">
                  <div class="col-left">CGST @2.5%</div>
                  <div class="col-right">+ &#8377;${foodCGST.toFixed(2)}</div>
                </div>
                <div class="table-row">
                  <div class="col-left">SGST @2.5%</div>
                  <div class="col-right">+ &#8377;${foodSGST.toFixed(2)}</div>
                </div>
                <div class="table-row total-row">
                  <div class="col-left">Total (with GST)</div>
                  <div class="col-right">&#8377;${foodTotalDisplay.toFixed(2)}</div>
                </div>
              ` : ''}
            </div>
          ` : ''}

          <!-- GRAND TOTAL -->
          <div class="dashed-divider"></div>
          <div class="section">
            <div class="item-row total-row">
              <div class="item-name">GRAND TOTAL</div>
              <div class="item-qty"></div>
              <div class="item-price">&#8377;${grandTotal.toFixed(2)}</div>
            </div>
          </div>

          <!-- PAYMENT DETAILS -->
          <div class="section">
            <div class="section-title">PAYMENT DETAILS</div>
            <div class="item-row">
              <div class="item-name">Advance Paid</div>
              <div class="item-qty"></div>
              <div class="item-price">- &#8377;${advancePayment.toFixed(2)}</div>
            </div>
            ${offeredDiscount > 0 && showGST ? `
              <div class="item-row">
                <div class="item-name">Discount</div>
                <div class="item-qty"></div>
                <div class="item-price">- &#8377;${offeredDiscount.toFixed(2)}</div>
              </div>
            ` : ''}
            <div class="item-row total-row">
              <div class="item-name">DUE AMOUNT</div>
              <div class="item-qty"></div>
              <div class="item-price">&#8377;${dueAmount.toFixed(2)}</div>
            </div>
          </div>

          <!-- GST RATES (only with GST) -->
          ${showGST ? `
            <div class="dashed-divider"></div>
            <div class="section">
              <div class="section-title">GST RATES</div>
              <div class="gst-rates-row"><span>Booking: CGST ${cgstRate}% + SGST ${sgstRate}%</span></div>
              <div class="gst-rates-row"><span>Food: CGST 2.5% + SGST 2.5%</span></div>
            </div>
          ` : ''}

          <!-- STATUS -->
          <div class="dashed-divider"></div>
          <div class="section">
            <div class="table-row">
              <div class="col-left">Status: ${(booking.status || 'N/A').replace(/-/g, ' ')}</div>
              <div class="col-right">Payment: ${booking.paymentType || 'N/A'}</div>
            </div>
            <div class="table-row">
              <div class="col-left">Cash Type: ${booking.cashType || 'N/A'}</div>
              <div class="col-right">Txn ID: ${transactionId}</div>
            </div>
          </div>

          <!-- FOOTER -->
          <div class="footer">
            <div>Thank you for choosing ${companyName}!</div>
            <div>Computer generated invoice</div>
            <div>Valid without signature</div>
          </div>

        </body>
      </html>
    `;

    const puppeteer = require('puppeteer');
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 260, height: 1, deviceScaleFactor: 1 });
    await page.setContent(thermalHTML, { waitUntil: 'networkidle0' });

    const contentHeight = await page.evaluate(() => document.body.scrollHeight);
    const heightInMM    = Math.ceil(contentHeight / 3.78) + 2;

    const pdfBuffer = await page.pdf({
      width:           '69mm',
      height:          `${heightInMM}mm`,
      printBackground: false,
      margin:          { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
      scale:           1,
      preferCSSPageSize: true
    });

    return pdfBuffer;

  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  } finally {
    if (browser) await browser.close();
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
    const { status, cancellReason } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required"
      });
    }

    const validStatuses = ["cancelled", "completed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed: cancelled, completed"
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // First, get the booking details to know which slot to update
    const existingBooking = await bookingModel.findById(req.params.id);
    
    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const updateFields = {
      status: status,
      logModifiedDate: logDate,
    };

    // 🔴 If Cancelled
    if (status === "cancelled") {
      updateFields.transactionStatus = "cancelled";

      if (cancellReason) {
        updateFields.cancellReason = cancellReason;
      }
    }

    // 🟢 If Completed
    if (status === "completed") {
      updateFields.transactionStatus = "completed";
      updateFields.completedAt = logDate;
    }

    // Update the booking status
    const order = await bookingModel.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    // 🔴 IMPORTANT: Update the slot's isBooked status to false in the theatre
    // This should happen for both cancelled AND completed bookings
    if (existingBooking.theatreId && existingBooking.time) {
      // Parse the time range from the booking
      const [fromTime, toTime] = existingBooking.time.split(' - ').map(t => t.trim());
      
      // Find the theatre and update the specific slot
      const theatre = await theatreModel.findOne({ theatreId: existingBooking.theatreId });
      
      if (theatre) {
        // Update in availableSlots array
        if (theatre.availableSlots && theatre.availableSlots.length > 0) {
          const slotIndex = theatre.availableSlots.findIndex(slot => 
            slot.fromTime === fromTime && slot.toTime === toTime
          );
          
          if (slotIndex !== -1) {
            // Set isBooked to false for this slot
            theatre.availableSlots[slotIndex].isBooked = false;
            await theatre.save();
            console.log(`Slot ${fromTime} - ${toTime} isBooked set to false for theatre ${theatre.name}`);
          }
        }
        
        // Also update in Slot model if you're using it
        await slotModel.updateMany(
          { 
            theatreId: theatre._id,
            "timings.fromtime": fromTime,
            "timings.totime": toTime
          },
          { 
            $set: { "timings.$.isBooked": false } 
          }
        );
      }
    }

    let message = "";
    if (status === "cancelled") {
      message = "Order has been cancelled successfully";
    } else if (status === "completed") {
      message = "Order marked as completed successfully";
    }

    res.status(200).json({
      success: true,
      message,
      order
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Something went wrong"
    });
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
          totalExtraPersonPrice: { $ifNull: ["$totalExtraPersonPrice", 0] },
          extraAddedPersons: { $ifNull: ["$extraAddedPersons", 0] },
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
          occasionPrice: 1,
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
          advancePayment: { $ifNull: ["$advancePayment", 0] },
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
          totalExtraPersonPrice: 1,
          referredCode: 1,
          offeredDiscount: 1,
          walletRedemption: 1,
          
          // ✅ YEH NAYE GST FIELDS ADD KIYE HAIN - SIRF YEH CHANGES HAIN
          showGst: 1,
          gstPercentage: 1,
          gstAmount: 1,
          cgstAmount: 1,
          sgstAmount: 1,
          baseSubtotal: 1,
          subtotalAfterDiscount: 1,
          offeredDiscountAmount: 1,
          finalTotal: 1,
          discountType: 1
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
        plan.offerPrice = plan.offerPrice;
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
      message: "Data retrieved successfully",
      data,
      planData: updatedPlanData,
      theatreData,
      occasionData,
      productData,
      slotsData,
      selectedProductData,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

exports.addOfferedDiscount = async function (req, res) {
  try {
    const { bookingId, offeredDiscount } = req.body;

    // Validate input
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "bookingId is required",
      });
    }

    if (offeredDiscount === undefined || offeredDiscount < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid offeredDiscount is required",
      });
    }

    // Find booking
    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check if discount is valid
    if (offeredDiscount > booking.remainingAmount) {
      return res.status(400).json({
        success: false,
        message: "Discount cannot exceed remaining amount",
      });
    }

    // Update booking: set offeredDiscount and reduce remainingAmount
    const updatedBooking = await bookingModel.findByIdAndUpdate(
      bookingId,
      {
        $set: { offeredDiscount },
        $inc: { remainingAmount: -offeredDiscount }
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Offered discount saved successfully",
      data: updatedBooking,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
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

// Optimized controller for completed bookings
exports.getallcompletedbookings = async function (req, res) {
  const { fromDate, toDate, slotId, singleDate, page, limit } = req.body;

  const condition = { status: "completed" };

  function isValidDate(dateString) {
    return /^\d{4}-\d{2}-\d{2}$/.test(dateString);
  }

  // Handle date range filters
  if (singleDate && isValidDate(singleDate)) {
    condition.logCreatedDate = {
      $gte: new Date(singleDate + "T00:00:00.000Z"),
      $lte: new Date(singleDate + "T23:59:59.999Z")
    };
  } else if (fromDate && toDate && isValidDate(fromDate) && isValidDate(toDate)) {
    condition.date = { $gte: fromDate, $lte: toDate };
  }

  if (slotId) condition.slotId = new mongoose.Types.ObjectId(slotId);

  const pageNumber = parseInt(page) || 1;
  const pageSize = parseInt(limit) || 10;

  try {
    const totalCount = await bookingModel.countDocuments(condition);

    // ✅ Step 1: Get all completed bookings to build history
    const allCompleted = await bookingModel.find(condition)
      .select("userEmail totalPrice logCreatedDate")
      .sort({ logCreatedDate: 1 })
      .lean();

    const userRewardMap = {}; // { email: { history: [...], totalSpent } }

    for (const booking of allCompleted) {
      const email = booking.userEmail;
      const price = booking.totalPrice || 0;

      if (!email) continue;

      if (!userRewardMap[email]) {
        userRewardMap[email] = {
          history: [],
          totalSpent: 0
        };
      }

      const points = price >= 5000 ? Math.floor(price * 0.10) : 0;

      userRewardMap[email].history.push({
        bookingNo: userRewardMap[email].history.length + 1,
        points
      });

      if (points > 0) {
        userRewardMap[email].totalSpent += price;
      }
    }

    // ✅ Step 2: Get paginated bookings
    const paginatedData = await bookingModel.find(condition)
      .select("orderId date time theatreName occasionName couponCode planName planOfferPrice theatrePrice extraPersonPrice gst subTotal totalPrice userName userEmail userPhone status cancellReason logCreatedDate")
      .sort({ logCreatedDate: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean();

    // ✅ Step 3: Attach userId and reward info to each booking
    const dataWithRewards = await Promise.all(paginatedData.map(async (booking) => {
      const email = booking.userEmail;

      // Fetch the user details, using _id (which is MongoDB's default identifier)
      const user = await userModel.findOne({ email }).select('_id');

      const userData = userRewardMap[email] || { history: [], totalSpent: 0 };

      const thisBookingDate = new Date(booking.logCreatedDate).getTime();
      const bookingNo = allCompleted.findIndex(b =>
        b.userEmail === email &&
        new Date(b.logCreatedDate).getTime() === thisBookingDate
      ) + 1;

      const pointsEarnedThisBooking = (booking.totalPrice >= 5000)
        ? Math.floor((booking.totalPrice || 0) * 0.10)
        : 0;

      return {
        ...booking,
        userId: user ? user._id.toString() : null,  // Use _id as userId and convert it to string
        bookingCount: userData.history.length,
        totalRewardPoints: Math.floor(userData.totalSpent * 0.10),
        pointsEarnedThisBooking,
        rewardHistory: userData.history
      };
    }));

    return res.status(200).json({
      success: true,
      message: "Completed bookings are retrieved successfully",
      data: dataWithRewards,
      totalCount,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(totalCount / pageSize)
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong", error: err.message });
  }
};


// Optimized controller for cancelled bookings
exports.getallcancelledbookings = async function (req, res) {
  const { fromDate, toDate, slotId, slotStartTime, slotEndTime, singleDate, page, limit, searchQuery } = req.body;

  const condition = { status: "cancelled" };

  function isValidDate(dateString) {
    return /^\d{4}-\d{2}-\d{2}$/.test(dateString);
  }

  // Single date filter
  if (singleDate && isValidDate(singleDate)) {
    condition.logCreatedDate = {
      $gte: new Date(singleDate + "T00:00:00.000Z"),
      $lte: new Date(singleDate + "T23:59:59.999Z")
    };
  }
  // Date range filter
  else if (fromDate && toDate && isValidDate(fromDate) && isValidDate(toDate)) {
    condition.date = { $gte: fromDate, $lte: toDate };
  }

  if (slotId) condition.slotId = new mongoose.Types.ObjectId(slotId);

  // Pagination defaults
  const pageNumber = parseInt(page) || 1;
  const pageSize = parseInt(limit) || 10;

  try {
    let query = bookingModel.find(condition)
      .select("orderId date time theatreName occasionName couponId couponCode couponAmount planName planOfferPrice theatrePrice extraPersonPrice gst subTotal totalPrice userName userEmail userPhone status transactionId transactionStatus logCreatedDate cancellReason")
      .sort({ logCreatedDate: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean();

    // Search filter
    if (searchQuery && searchQuery.trim() !== "") {
      const regex = new RegExp(searchQuery, "i");
      query = query.find({
        $or: [
          { theatreName: regex },
          { userName: regex },
          { userPhone: regex },
          { orderId: regex },
          { occasionName: regex },
          { status: regex }
        ]
      });
    }

    const data = await query;

    const cancelledBookingExcel = data.map(val => ({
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
      transactionId: val.transactionId,
      transactionStatus: val.transactionStatus,
      couponAmount: val.couponAmount,
      cancellReason: val.cancellReason,
    }));

    // Total count for pagination
    const totalCount = await bookingModel.countDocuments(condition);

    return res.status(200).json({
      success: true,
      message: "Cancelled bookings retrieved successfully",
      data,
      cancelledBookingExcel,
      totalCount,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(totalCount / pageSize)
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};




// Delete Booking Controller
exports.deleteBooking = async function (req, res) {
  const { bookingId } = req.params;

  // Validate bookingId
  if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking ID"
    });
  }

  try {
    const deletedBooking = await bookingModel.findByIdAndDelete(bookingId);

    if (!deletedBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking deleted successfully",
      data: deletedBooking
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong"
    });
  }
};

// pending bookings - optimized & fast
// Optimized controller for pending bookings - fast & paginated
exports.getallpendingbookings = async function (req, res) {
  const {
    fromDate,
    toDate,
    slotId,
    slotStartTime,
    slotEndTime,
    singleDate,
    page,
    limit,
    searchQuery,
  } = req.body;

  const isValidDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date);

  // Include both pending and payment-initiated statuses
  let condition = {
    $and: [{
      $or: [{ status: "pending" },
      { status: "payment-initiated" },
      { status: "payment-intiated" }]
    }]
  };

  // Date filters
  if (singleDate && isValidDate(singleDate)) {
    condition.date = singleDate;
  } else if (fromDate && toDate && isValidDate(fromDate) && isValidDate(toDate)) {
    condition.date = { $gte: fromDate, $lte: toDate };
  }

  // Slot time filter
  if (slotStartTime && slotEndTime) {
    condition.$expr = {
      $and: [
        { $eq: [{ $arrayElemAt: [{ $split: ["$time", " / "] }, 0] }, slotStartTime] },
        { $eq: [{ $arrayElemAt: [{ $split: ["$time", " / "] }, 1] }, slotEndTime] },
      ],
    };
  }

  // SlotId filter
  if (slotId) condition.slotId = new mongoose.Types.ObjectId(slotId);

  // Pagination
  const pageNumber = parseInt(page) || 1;
  const pageSize = parseInt(limit) || 10;

  try {
    let query = bookingModel.find(condition)
      .select(
        "orderId date time theatreName occasionName couponCode couponAmount planName planOfferPrice theatrePrice extraPersonPrice gst subTotal totalPrice userName userEmail userPhone status transactionId transactionStatus logCreatedDate type products planId bookingSource heardFrom"
      )
      .sort({ logCreatedDate: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean();

    // Search filter
    if (searchQuery && searchQuery.trim() !== "") {
      const regex = new RegExp(searchQuery, "i");
      query = query.find({
        $or: [
          { theatreName: regex },
          { userName: regex },
          { userPhone: regex },
          { orderId: regex },
          { occasionName: regex },
          { status: regex },
        ],
      });
    }

    let data = await query;

    // Bulk fetch combo plan products
    const comboPlanIds = data.filter(b => b.type === "combo" && b.planId).map(b => b.planId);
    const plans = comboPlanIds.length > 0 ? await planModel.find({ _id: { $in: comboPlanIds } }).lean() : [];
    const planMap = {};
    plans.forEach(plan => { planMap[plan._id] = plan.productIds || [] });

    // Ensure missing fields are always included
    data = data.map(val => ({
      ...val,
      bookingSource: val.bookingSource || null,
      heardFrom: val.heardFrom || null,
    }));

    // Total count for pagination
    const totalCount = await bookingModel.countDocuments(condition);

    return res.status(200).json({
      success: true,
      message: "Pending and payment-initiated bookings retrieved successfully",
      data,
      totalCount,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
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




// PUT /api/bookings/:bookingId/products
exports.updateBookingProducts = async (req, res) => {
  const { bookingId } = req.params;
  const { products } = req.body; // Array of { productId, quantity, price, type, name }

  try {
    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Clone existing products
    let updatedProducts = [...booking.products];

    // Loop through each product in the request body
    for (let item of products) {
      // ✅ Check if productId exists (for new products)
      if (item.productId) {
        // New product - fetch from database
        const foundProduct = await productModel.findById(item.productId).select('name price type');
        if (!foundProduct) continue;

        const price = parseFloat(foundProduct.price) || 0;
        const isCake = foundProduct.type === "cake" || foundProduct.type === "grams";
        const quantity = item.quantity;
        const totalPrice = isCake
          ? price * (quantity / 500)
          : price * quantity;

        // Add new product
        updatedProducts.push({
          _id: foundProduct._id,
          name: foundProduct.name,
          type: foundProduct.type,
          price: price,
          quantity: quantity,
          totalPrice: totalPrice,
          cakeType: foundProduct.cakeType || null,
          cakePremiumOrNormal: foundProduct.cakePremiumOrNormal || null
        });
      } 
      // ✅ For existing products (with _id)
      else if (item._id) {
        const foundProduct = await productModel.findById(item._id).select('name price type');
        if (!foundProduct) continue;

        const index = updatedProducts.findIndex(
          (p) => p._id.toString() === item._id.toString()
        );

        const price = parseFloat(foundProduct.price) || 0;
        const isCake = foundProduct.type === "cake" || foundProduct.type === "grams";
        const quantity = item.quantity;
        const totalPrice = isCake
          ? price * (quantity / 500)
          : price * quantity;

        if (index !== -1) {
          // Update existing product
          updatedProducts[index].quantity = quantity;
          updatedProducts[index].price = price;
          updatedProducts[index].totalPrice = totalPrice;
          updatedProducts[index].type = foundProduct.type;
          updatedProducts[index].name = foundProduct.name;
        }
      }
    }

    // Recalculate product total after updating the products
    const productTotal = updatedProducts.reduce((sum, p) => {
      if (p.totalPrice) {
        return sum + p.totalPrice;
      }
      const unitPrice = parseFloat(p.price) || 0;
      const quantity = p.quantity || 0;

      if (p.type === "cake" || p.type === "grams") {
        return sum + (unitPrice * (quantity / 500));
      } else {
        return sum + (unitPrice * quantity);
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



// DELETE /api/bookings/:bookingId/products/:productId
exports.deleteBookingProduct = async (req, res) => {
  const { bookingId, productId } = req.params;

  try {
    // Find the booking
    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ 
        success: false,
        message: "Booking not found" 
      });
    }

    // Find product index in products array
    const productIndex = booking.products.findIndex(
      (p) => p._id.toString() === productId
    );

    if (productIndex === -1) {
      return res.status(404).json({ 
        success: false,
        message: "Product not found in this booking" 
      });
    }

    // Remove the product from products array
    booking.products.splice(productIndex, 1);
    booking.markModified("products");

    // Recalculate product total after deletion
    const productTotal = booking.products.reduce((sum, p) => {
      if (p.totalPrice) {
        return sum + p.totalPrice;
      }
      const unitPrice = parseFloat(p.price) || 0;
      const quantity = p.quantity || 0;

      if (p.type === "cake" || p.type === "grams") {
        return sum + (unitPrice * (quantity / 500));
      } else {
        return sum + (unitPrice * quantity);
      }
    }, 0);

    // Add other charges
    const theatreCharge = booking.theatrePrice || 0;
    const occasionCharge = booking.occasionPrice || 0;
    const extraPersons =
      (booking.extraAddedPersonsForTheatre || 0) *
      (booking.extraPersonPrice || 0);

    // Recalculate subTotal and totalPrice
    const subTotal = productTotal + theatreCharge + occasionCharge + extraPersons;

    booking.subTotal = subTotal;
    booking.totalPrice = subTotal;

    // Save the updated booking
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      booking: booking
    });

  } catch (error) {
    console.error("Error deleting product:", error);
    return res.status(500).json({ 
      success: false,
      message: "Server error",
      error: error.message 
    });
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

// ✅ Get All Notifications (Admin)
exports.getAllNotifications = async (req, res) => {
  try {
    const notifications = await NotificationModel.find()
      .populate("userId", "name email phone") // User basic details populate
      .populate("userDetails.bookingId", "bookingDate status") // Booking details populate
      .sort({ createdAt: -1 }); // Latest first

    if (!notifications || notifications.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No notifications found",
      });
    }

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching notifications",
      error: error.message,
    });
  }
};



// ✅ Delete Notification (Admin)
exports.deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const deletedNotification = await NotificationModel.findByIdAndDelete(notificationId);

    if (!deletedNotification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
      deletedNotification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting notification",
      error: error.message,
    });
  }
};




exports.createBlog = async (req, res) => {
  try {
    const {
      slug,
      title,
      author,
      date,
      excerpt,
      content,
      metaTitle,
      metaDescription,
      tags,
      readTime,
      type                // ✅ NEW FIELD
    } = req.body;

    // Check if blog with same slug already exists
    const existingBlog = await Blog.findOne({ slug });
    if (existingBlog) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Blog with this slug already exists'
      });
    }

    // Validate type (optional or required — choose one)
    if (!type) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Blog type is required'
      });
    }

    // Handle featured image
    let featuredImage = '';
    if (req.file) {
      featuredImage = `uploads/blogImages/${req.file.filename}`;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Featured image is required'
      });
    }

    const blog = new Blog({
      slug,
      title,
      author,
      date,
      excerpt,
      content,
      featuredImage,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt,
      tags: tags ? (typeof tags === 'string' ? tags.split(',') : tags) : [],
      readTime: readTime || '5 min read',
      type                     // ✅ ADDED HERE
    });

    await blog.save();

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      blog
    });

  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error('Create blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating blog'
    });
  }
};


exports.getAllBlogs = async (req, res) => {
  try {
    // Optional query params for search, tag, author, pagination
    const { search, tag, author, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }

    if (tag) {
      filter.tags = { $in: [tag] };
    }

    if (author) {
      filter.author = { $regex: author, $options: "i" };
    }

    const skip = (page - 1) * limit;

    // ✅ Fetch blogs with pagination and sorting (latest first)
    const blogs = await Blog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // ✅ Total count for pagination
    const total = await Blog.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Blogs fetched successfully",
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      blogs,
    });
  } catch (error) {
    console.error("Get all blogs error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching blogs",
    });
  }
};



exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      slug,
      title,
      author,
      date,
      excerpt,
      content,
      metaTitle,
      metaDescription,
      tags,
      readTime,
      type            // ✅ NEW FIELD
    } = req.body;

    // ✅ Find the existing blog
    const blog = await Blog.findById(id);
    if (!blog) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // ✅ If new image uploaded, delete old one and update path
    if (req.file) {
      if (blog.featuredImage && fs.existsSync(blog.featuredImage)) {
        fs.unlinkSync(blog.featuredImage);
      }
      blog.featuredImage = `uploads/blogImages/${req.file.filename}`;
    }

    // ✅ Update other fields
    if (slug) blog.slug = slug;
    if (title) blog.title = title;
    if (author) blog.author = author;
    if (date) blog.date = date;
    if (excerpt) blog.excerpt = excerpt;
    if (content) blog.content = content;
    if (metaTitle) blog.metaTitle = metaTitle;
    if (metaDescription) blog.metaDescription = metaDescription;
    if (tags) blog.tags = typeof tags === "string" ? tags.split(",") : tags;
    if (readTime) blog.readTime = readTime;

    // ✅ Update type
    if (type) blog.type = type;

    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog,
    });

  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error("Update blog error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating blog",
    });
  }
};




exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // ✅ Delete featured image from uploads folder
    if (blog.featuredImage && fs.existsSync(blog.featuredImage)) {
      fs.unlinkSync(blog.featuredImage);
    }

    // ✅ Delete blog from DB
    await Blog.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    console.error("Delete blog error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting blog",
    });
  }
};



exports.getAllPublishedBlogs = async (req, res) => {
  try {
    // Optional filters (for search, tag, author, type, pagination)
    const { search, tag, author, type, page = 1, limit = 10 } = req.query;

    const filter = { status: "published" }; // ✅ Only published blogs

    // 🔍 Search filter
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }

    // 🔍 Tag filter
    if (tag) {
      filter.tags = { $in: [tag] };
    }

    // 🔍 Author filter
    if (author) {
      filter.author = { $regex: author, $options: "i" };
    }

    // 🔍 Type filter (supports single or multiple)
    if (type) {
      const types = type.split(",").map(t => t.trim());
      filter.type = { $in: types };
    }

    const skip = (page - 1) * limit;

    const blogs = await Blog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Blog.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Published blogs fetched successfully",
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      blogs,
    });

  } catch (error) {
    console.error("Get published blogs error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching published blogs",
    });
  }
};


/// banner


exports.createBanner = async (req, res) => {
  try {
    const { type, title, description } = req.body;

    // Ensure at least one image is uploaded
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one banner image is required",
      });
    }

    // Get images for desktop and mobile
    const desktopImages = req.files.desktopImages
      ? req.files.desktopImages.map((file) => `uploads/bannerImages/${file.filename}`)
      : [];

    const mobileImages = req.files.mobileImages
      ? req.files.mobileImages.map((file) => `uploads/bannerImages/${file.filename}`)
      : [];

    if (desktopImages.length === 0 && mobileImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one desktop or mobile image is required",
      });
    }

    const banner = new Banner({
      desktopImages,
      mobileImages,
      type,
      title,
      description,
    });

    await banner.save();

    res.status(201).json({
      success: true,
      message: "Banner created successfully",
      banner,
    });
  } catch (error) {
    // Delete uploaded files if something fails
    if (req.files) {
      Object.values(req.files).forEach((fileArray) => {
        fileArray.forEach((f) => fs.unlinkSync(f.path));
      });
    }
    console.error("Create banner error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating banner",
    });
  }
};

// 🟩 Get All Banners
exports.getAllBanners = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = {};
    if (type) filter.type = type;

    const banners = await Banner.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Banners fetched successfully",
      total: banners.length,
      banners,
    });
  } catch (error) {
    console.error("Get all banners error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching banners",
    });
  }
};

// 🟩 Update Banner (can replace all images)
exports.updateBanner = async (req, res) => {
  try {
    const { bannerId } = req.params;
    const { type, title, description } = req.body;

    const banner = await Banner.findById(bannerId);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    // Handle new desktop images
    if (req.files?.desktopImages?.length > 0) {
      // delete old desktop images
      banner.desktopImages.forEach((img) => {
        fs.existsSync(img) && fs.unlinkSync(img);
      });

      banner.desktopImages = req.files.desktopImages.map(
        (file) => `uploads/bannerImages/${file.filename}`
      );
    }

    // Handle new mobile images
    if (req.files?.mobileImages?.length > 0) {
      // delete old mobile images
      banner.mobileImages.forEach((img) => {
        fs.existsSync(img) && fs.unlinkSync(img);
      });

      banner.mobileImages = req.files.mobileImages.map(
        (file) => `uploads/bannerImages/${file.filename}`
      );
    }

    // Update text fields
    if (type) banner.type = type;
    if (title) banner.title = title;
    if (description) banner.description = description;

    await banner.save();

    res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      banner,
    });
  } catch (error) {
    // cleanup newly uploaded files if error
    if (req.files) {
      Object.values(req.files).forEach((fileArray) => {
        fileArray.forEach((f) => fs.unlinkSync(f.path));
      });
    }

    console.error("Update banner error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating banner",
    });
  }
};

// 🟩 Delete Banner
exports.deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const banner = await Banner.findById(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    // delete stored images
    if (banner.bannerImg && banner.bannerImg.length > 0) {
      banner.bannerImg.forEach((imgPath) => {
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });
    }

    await Banner.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    console.error("Delete banner error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting banner",
    });
  }
};




exports.getAllReferrals = async (req, res) => {
  try {
    // Get all users with referral codes
    const users = await userModel.find({
      referralCode: { $exists: true, $ne: [] }
    })
      .select('name email phone referralCode createdAt')
      .sort({ createdAt: -1 });

    // Fetch referral statistics for each user
    const usersWithReferralStats = await Promise.all(
      users.map(async (user) => {
        const successfulReferrals = await bookingModel.countDocuments({
          referredBy: { $in: user.referralCode },
          status: 'completed'
        });

        const totalReferrals = await bookingModel.countDocuments({
          referredBy: { $in: user.referralCode }
        });

        const activeReferrals = await bookingModel.countDocuments({
          referredBy: { $in: user.referralCode },
          status: { $in: ['booking-confirmed', 'payment-intiated'] }
        });

        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          referralCodes: user.referralCode || [],
          totalReferrals: totalReferrals,
          successfulReferrals: successfulReferrals,
          activeReferrals: activeReferrals,
          pendingReferrals: totalReferrals - successfulReferrals,
          joinedDate: user.createdAt
        };
      })
    );

    res.status(200).json({
      success: true,
      message: 'Referral data fetched successfully',
      data: usersWithReferralStats,
      totalUsers: usersWithReferralStats.length
    });

  } catch (error) {
    console.error('Error fetching referral data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching referral data',
      error: error.message
    });
  }
};


// ✅ Get User Rewards and History
exports.getAllMyRewards = async function (req, res) {
  try {
    const { userId } = req.params;  // Get userId from params

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    // Fetch user details by userId (optional, can be used to get user's email or phone for further query)
    const user = await userModel.findById(userId).select("email phone name");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Get all completed bookings for the user
    const userBookings = await bookingModel.find({
      $or: [
        { userEmail: user.email },
        { userPhone: user.phone }
      ],
      status: "completed"
    });

    // Map through the bookings and calculate rewards
    const userRewardHistory = [];
    let totalSpent = 0;

    for (const booking of userBookings) {
      const price = booking.totalPrice || 0;
      const points = price >= 5000 ? Math.floor(price * 0.10) : 0;

      if (points > 0) {
        userRewardHistory.push({
          bookingId: booking.orderId,
          pointsEarned: points,
          date: booking.logCreatedDate,
          totalPrice: price,
          status: booking.status
        });
        totalSpent += price;
      }
    }

    const totalRewardPoints = Math.floor(totalSpent * 0.10); // Calculate total reward points

    return res.status(200).json({
      success: true,
      message: "Rewards and history fetched successfully",
      data: {
        user: {
          name: user.name,
          email: user.email,
          phone: user.phone
        },
        totalRewardPoints: totalRewardPoints,  // Total points accumulated
        rewardHistory: userRewardHistory        // Reward history per booking
      }
    });

  } catch (err) {
    console.log('❌ Get Rewards Error:', err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching rewards history"
    });
  }
};




// Add custom cake image to booking
exports.addCustomCakeImage = async function (req, res) {
  try {
    const { bookingId } = req.params;

    // Check file
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image file"
      });
    }

    // Validate bookingId
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Booking ID is required"
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Find booking
    const booking = await bookingModel.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Initialize array if not exists
    if (!booking.customCakeImages) {
      booking.customCakeImages = [];
    }

    // Image object
    const imageObject = {
      image: req.file.path,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      uploadedAt: logDate
    };

    // Push image
    booking.customCakeImages.push(imageObject);

    booking.logModifiedDate = logDate;

    const savedBooking = await booking.save();

    res.status(200).json({
      success: true,
      message: "Custom cake image uploaded successfully",
      image: imageObject,
      allImages: savedBooking.customCakeImages
    });

  } catch (error) {
    console.log("Error uploading custom cake image:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong"
    });
  }
};