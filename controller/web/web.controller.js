// impoting models
const faqModel = require("../../model/faq");
const occasionModel = require("../../model/occasion");
const homesliderModel = require("../../model/homeSlider");
const testimonialModel = require("../../model/testimonial");
// const theatreModel = require("../../model/theatre");
const contactusModel = require("../../model/contactus");
const howtojoinModel = require("../../model/howTojoin");
const latestInfoModel = require("../../model/latestInfo");
const highlightModel = require("../../model/highlight");
const slotModel = require("../../model/slots");
const bookingModel = require("../../model/booking");
const planModel = require("../../model/plan");
const productModel = require("../../model/product");
const categoryModel = require("../../model/category");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");
const popupModel = require("../../model/popup");
const theatreModel = require("../../model/theatre");
const offreModel = require("../../model/offers");
var sha256 = require("sha256");
var uniqid = require("uniqid");
var store = require("store");
var axios = require("axios");
var path = require("path");
const ejs = require("ejs");
const fs = require("fs");
const chargesModel = require("../../model/charges");
const slotManagementModel = require("../../model/slotmanagenent");
const Razorpay = require("razorpay");

const paymentModel = require("../../model/payments");
const { generateInvoice } = require("../../controller/web/invoice.controller");
const {
  newgenerateInvoice,
} = require("../../controller/web/invoice.controller");

const moment = require("moment");

const { DateTime } = require("luxon");
const theatre = require("../../model/theatre");
// get home page
exports.getallmodules = async function (req, res) {
  try {
    const [
      faqs,
      occasions,
      homesliders,
      testimonials,
      contactus,
      howtojoin,
      latestinfo,
      highlight,
      popup,
      offer,
      theatres,
    ] = await Promise.all([
      faqModel.find({ status: "active" }),
      occasionModel.find({ status: "active" }),
      homesliderModel.find({ status: "active" }),
      testimonialModel.find({ status: "active" }),
      //   gets
      contactusModel.find({}),
      howtojoinModel.find({}),
      latestInfoModel.find({}),
      highlightModel.find({}),
      popupModel.find({}),
      offreModel.find({}),
      theatreModel.find({}),
    ]);

    return res.status(200).json({
      success: true,
      message: "success",
      faqs,
      occasions,
      homesliders,
      testimonials,
      contactus,
      howtojoin,
      latestinfo,
      highlight,
      popup,
      offer,
      theatres,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//GETSLOTDETIALSBYID
exports.GETSLOTDETIALSBYID = async function (req, res) {
  try {
    const slot = await slotModel.findOne({ _id: req.body.slotId });

    const date = req.body.date;

    // Find bookings for the specified date and slotId
    const slotDetails = await bookingModel.find({
      date,
      slotId: req.body.slotId,
    });

    res.status(200).json({
      success: true,
      message: "Slot details retrieved successfully",
      slotDetails,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//GET PLANS AND PRODUCTS BY PASSING THE OCCASION ID
// exports.getPlansByOccasionId = async function (req, res) {
//   try {
//     const occasionId = new mongoose.Types.ObjectId(req.body.occasionId); // Convert to ObjectId
//     const theatreId = new mongoose.Types.ObjectId(req.body.theatreId); // Convert to ObjectId

//     // Log the inputs for debugging
//     console.log(
//       `Searching for occasionId: ${occasionId} and theatreId: ${theatreId}`
//     );

//     // Find occasion details
//     const occasion = await occasionModel.findOne({ _id: occasionId });
//     if (!occasion) {
//       return res.status(400).json({
//         success: false,
//         message: "No data found for the provided occasion ID",
//       });
//     }

//     // Find theatre details
//     const theatre = await theatreModel.findOne({ _id: theatreId });
//     if (!theatre) {
//       console.error(`Theatre not found with ID: ${theatreId}`);
//       return res.status(400).json({
//         success: false,
//         message: "No data found for the provided theatre ID",
//       });
//     }

//     // Find plans for the given occasion and theatre
//     const plans = await planModel.find(
//       { occasionId, theatreId }, // Query for both occasionId and theatreId
//       { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
//     );

//     // Check if any plans were found
//     if (plans.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No plans found for the provided occasion and theatre IDs",
//       });
//     }

//     // Gather product IDs from the plans
//     const productIds = plans.flatMap((plan) =>
//       plan.productIds.map((p) => p.value)
//     ); // Extract 'value' from each productId object

//     // Find products associated with the retrieved product IDs
//     const products = await productModel.find(
//       { _id: { $in: productIds } },
//       { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
//     );

//     // Filter products to include only those with the given occasionId
//     const filteredProducts = products.filter((product) =>
//       product.occasionId.some((occ) => occ.value === occasionId)
//     );

//     res.status(200).json({
//       success: true,
//       message: "Plans and associated products retrieved successfully",
//       occasion,
//       plans, // Return plans as an array
//       products: filteredProducts,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

//test 2

exports.getPlansByOccasionId = async function (req, res) {
  try {
    const { occasionId, theatreId } = req.body;

    // Check for missing parameters
    if (!occasionId || !theatreId) {
      return res.status(400).json({
        success: false,
        message: "Occasion ID and Theatre ID are required",
      });
    }

    // Convert to ObjectId
    const theatreObjectId = new mongoose.Types.ObjectId(theatreId);

    // Log the inputs for debugging
    console.log(
      `Searching for occasionId: ${occasionId} and theatreId: ${theatreObjectId}`
    );

    // Find occasion details (assuming occasionId is a string)
    const occasion = await occasionModel.findOne({
      _id: new mongoose.Types.ObjectId(occasionId),
    });
    // if (!occasion) {
    //   return res.status(404).json({
    //     success: false,
    //     message: "No data found for the provided occasion ID",
    //   });
    // }

    // Find theatre details
    //const theatre = await theatreModel.findOne({ _id: theatreObjectId });

    // Find plans for the given occasion and theatre
    // const plans = await planModel.find(
    //   { occasionId: occasionId, theatreId: theatreObjectId }, // Using string occasionId here
    //   { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    // );

    const plans = await planModel.aggregate([
      {
        $match: {
          occasionId: new mongoose.Types.ObjectId(occasionId),
          theatreId: new mongoose.Types.ObjectId(theatreObjectId),
        },
      },
      {
        $lookup: {
          from: "theatres",
          localField: "theatreId",
          foreignField: "_id",
          as: "theatre",
        },
      },
      {
        $unwind: {
          path: "$theatre",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "occasions",
          localField: "occasionId",
          foreignField: "_id",
          as: "occasions",
        },
      },
      {
        $unwind: {
          path: "$occasions",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          theatreName: "$theatre.name",
          occassionName: "$occasions.name",
        },
      },
      {
        $project: {
          theatre: 0,
          occasions: 0,
        },
      },
    ]);

    // Check if any plans were found
    if (plans.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Plans and associated products retrieved successfully",
        occasion,
        plans,
        products: [],
      });
    }

    // Gather product IDs from the plans
    const productIds = plans.flatMap((plan) =>
      plan.productIds.map((p) => p.value)
    );
    console.log(`Product IDs found in plans: ${productIds}`);

    // Find products associated with the retrieved product IDs
    const products = await productModel.find(
      { _id: { $in: productIds.map((id) => new mongoose.Types.ObjectId(id)) } }, // Convert to ObjectId
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    // Debugging: Log the products found
    console.log(`Products retrieved: ${JSON.stringify(products)}`);

    // Return the detailed plans and products
    res.status(200).json({
      success: true,
      message: "Plans and associated products retrieved successfully",
      occasion,
      plans,
      products,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

//BY PASSING THE CATEGORYID AND GETTING THE PLAN PRODUCTS ASSOCIATED TO THAT CATEGORYID AND ALL THE PRODUCTS
// THAT BELONG TO THAT CATEGORYID

exports.getproductsANDAAaddonproducts = async function (req, res) {
  try {
    const categoryId = req.body.categoryId;

    // Find category details
    const category = await categoryModel.findOne(
      { _id: categoryId },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "No data found for the provided category ID",
      });
    }

    // Get all products for the category
    const allProducts = await productModel.find(
      { categoryId },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    // Extract product IDs
    const productIds = allProducts.map((product) => product._id);

    // Get plans based on the product IDs
    const plans = await planModel.find(
      { productId: { $in: productIds } },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    // // Extract all unique product IDs from plans
    // const planProductIds = [
    //   ...new Set(plans.flatMap((plan) => plan.productIds)),
    // ];

    // Extract all unique product IDs from plans
    const planProductIds = [
      ...new Set(
        plans.flatMap((plan) => plan.productIds.map((id) => id.value))
      ),
    ];

    // Get details of all products in plans
    const planProducts = await productModel.find(
      { _id: { $in: planProductIds } },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    res.status(200).json({
      success: true,
      message: "Plans and associated products retrieved successfully",
      category,
      planProducts,
      products: allProducts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

// GET PRODUCTS BY PLAN ID
exports.getProductsByPlanId = async function (req, res) {
  try {
    const planId = req.body.planId;

    // Validate planId
    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID format",
      });
    }

    // Find plan details
    const plan = await planModel.findOne(
      { _id: planId },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (!plan) {
      return res.status(400).json({
        success: false,
        message: "No data found for the provided plan ID",
      });
    }

    // Extract product IDs from the plan and ensure they are valid ObjectIds
    const planProductIds = plan.productIds
      .map((id) => {
        if (typeof id === "object" && id.value) {
          return id.value;
        }
        return id;
      })
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    // Get details of all products in the plan
    const planProducts = await productModel.find(
      { _id: { $in: planProductIds } },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    // Get the category ID from the first product in the plan (assuming all products in a plan belong to the same category)
    const categoryId =
      planProducts.length > 0 ? planProducts[0].categoryId : null;

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "No category associated with the provided plan ID",
      });
    }

    // Get all products for the category
    const allProducts = await productModel.find(
      { categoryId },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    res.status(200).json({
      success: true,
      message: "Plan and associated products retrieved successfully",
      plan,
      planProducts,
      products: allProducts,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//get the slots by passing the theareID
exports.gettheatreidbyslots = async function (req, res) {
  try {
    const theatreId = req.body.theatreId;

    // Find slots associated with the theatreId
    const slots = await slotModel.find({ theatreId: theatreId });

    if (!slots || slots.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No slots found for the provided theatre ID",
      });
    }

    res.status(200).json({
      success: true,
      message: "Slots retrieved successfully",
      slots,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

exports.getSlotsByDate = async function (req, res) {
  try {
    const { slotDate, theatreId } = req.body;

    // Validate input
    if (!theatreId || !slotDate) {
      return res.status(400).json({
        success: false,
        message:
          "Theatre ID and slotDate are required to fetch available slots",
      });
    }

    // Fetch available slots for the given theatreId status: "active"
    const availableSlots = await slotModel
      .findOne({ theatreId })
      .sort({ logCreatedDate: -1 });

    if (!availableSlots) {
      return res.status(404).json({
        success: false,
        message: "No available slots found for the given theatreId",
      });
    }

    const currentDate = new Date().toISOString().split("T")[0]; // Current date
    const currentTime = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Calcutta",
    });

    let slots = [];
    let timings = availableSlots.timings;
    let falseCount = 0;
    console.log("Timings:", timings);

    // Check bookings for each slot
    await Promise.all(
      timings.map(async (slot) => {
        const slotTime = slot.fromtime + " / " + slot.totime;

        // Booking check
        const bookings = await bookingModel.countDocuments({
          date: slotDate,
          theatreId,
          time: slotTime,
        });

        console.log(`Checking slot: ${slotTime}, Bookings: ${bookings}`);

        // Determine if the slot is booked based on the date and time
        let isBooked;
        if (slotDate === currentDate) {
          // For today's date, also check if fromTime is less than or equal to currentTime
          isBooked = bookings > 0 || slot.fromtime <= currentTime;
        } else {
          // For future dates, just check if it's booked
          isBooked = bookings > 0;
        }

        // Increment falseCount if the slot is not booked
        if (!isBooked) {
          falseCount++;
        }

        // Add slot with isBooked property
        slots.push({
          ...slot,
          isBooked,
        });
      })
    );

    // Sort slots by fromtime in ascending order
    slots.sort((a, b) => a.fromtime.localeCompare(b.fromtime));

    return res.status(200).json({
      success: true,
      message: "Available slots with booking status retrieved successfully",
      slots,
      falseCount,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

//--------------------- BY THEATRE AND DATE #END# -------------------------------------//
//get all categorys belongs to it products
exports.getAllcategorysandproductss = async function (req, res) {
  try {
    // let condition = {};
    // let regex = new RegExp(req.query.searchQuery, "i");
    // if (req.query.searchQuery !== "") {
    //   condition = {
    //     $or: [{ name: regex }],
    //   };
    // }
    // console.log(condition);

    const data = await categoryModel.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "categoryId",
          as: "products",
        },
      },

      {
        $unwind: {
          path: "$products",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $group: {
          _id: "$_id",
          categoryName: { $first: "$name" },
          logCreatedDate: { $first: "$logCreatedDate" },
          products: {
            $push: {
              _id: "$products._id",
              name: "$products.name",
              image: "$products.image",
              type: "$products.type",
              price: "$products.price",
              quantity: "$products.quantity",
              description: "$products.description",
              status: "$products.status",
            },
          },
        },
      },
      {
        $sort: {
          logCreatedDate: -1,
        },
      },
    ]);

    return res
      .status(200)
      .json({ success: true, message: "Data retrived successfully", data });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//get slots by passing only date
exports.getSlotsByOnlyDate = async function (req, res) {
  try {
    const { slotDate } = req.body;

    // Validate input
    if (!slotDate) {
      return res.status(400).json({
        success: false,
        message: "slotDate is required to fetch available slots",
      });
    }

    // Fetch all theatres
    const theatres = await theatreModel.find({});

    if (!theatres || theatres.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No theatres found",
      });
    }

    let slotsByTheatre = [];

    // Function to convert time string "HH:mm" to minutes since midnight
    const timeToMinutes = (time) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    // Iterate over each theatre to check available slots
    await Promise.all(
      theatres.map(async (theatre) => {
        const availableSlots = await slotModel
          .findOne({ theatreId: theatre._id })
          .sort({ logCreatedDate: -1 });

        if (availableSlots && Array.isArray(availableSlots.timings)) {
          let theatreSlots = [];
          await Promise.all(
            availableSlots.timings.map(async (slot) => {
              const slotTime = slot.fromtime + " / " + slot.totime;

              // Check bookings for each slot
              const bookings = await bookingModel.countDocuments({
                date: slotDate,
                theatreId: theatre._id,
                time: slotTime,
              });

              if (bookings === 0) {
                theatreSlots.push(slot);
              }
            })
          );

          // Sort the slots by fromtime in ascending order
          theatreSlots.sort((a, b) => {
            return timeToMinutes(a.fromtime) - timeToMinutes(b.fromtime);
          });

          if (theatreSlots.length > 0) {
            slotsByTheatre.push({
              theatreId: theatre._id,
              theatreName: theatre.name,
              slots: theatreSlots,
            });
          }
        }
      })
    );

    // Sort theatres by theatreId to maintain a consistent order
    slotsByTheatre.sort((a, b) =>
      a.theatreId.toString().localeCompare(b.theatreId.toString())
    );

    return res.status(200).json({
      success: true,
      message: "Available slots retrieved successfully",
      slotsByTheatre,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

//GET ALL THEARES AND THE COUNT BASED ON GETTING THE CURRENT TIME BASED ON THE TODAYS DATE AND ALSO
//BY POST DATE
//------------------------------ OLD API THE GET ALL THEATRES PREVIOUS FLOW --------------------//
/*
exports.getAlltheatres = async function (req, res) {
  try {
    // Get slotDate from request body, default to current date
    const slotDate =
      req.body.slotDate || new Date().toISOString().split("T")[0];

    const currentTime = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Calcutta",
    });

    // Fetch all theatres
    const theatres = await theatreModel
      .find()
      .sort({ logCreatedDate: -1 })
      .exec();

    // Fetch all bookings for the specified date
    const bookings = await bookingModel.find({ date: slotDate }).exec();
    // const bookedSlots = bookings.flatMap((booking) => {
    //   // Split booking times into an array of time slots
    //   return booking.time.split(" / ").map((time) => ({
    //     theatreId: booking.theatreId, // Keep as ObjectId
    //     time,
    //   }));
    // });

    const bookedSlots = bookings.flatMap((booking) => {
      // Ensure booking.time is defined before splitting
      if (booking.time) {
        return booking.time.split(" / ").map((time) => ({
          theatreId: booking.theatreId, // Keep as ObjectId
          time,
        }));
      } else {
        // Handle cases where booking.time is undefined or null
        return [];
      }
    });

    // Fetch all slots status: "active"
    const allSlots = await slotModel.find({}).exec();

    // Function to check if a slot is booked
    const isSlotBooked = (theatreId, fromTime) => {
      return bookedSlots.some(
        (booking) =>
          booking.theatreId.equals(theatreId) && // Use equals for ObjectId comparison
          booking.time === fromTime
      );
    };

    // Process each theatre
    const theatresWithSlotCount = await Promise.all(
      theatres.map(async (theatre) => {
        let availableSlotsCount = 0;
        const availableSlots = [];

        // Get slots for the current theatre from slotModel
        const theatreSlots = allSlots.filter(
          (slot) => slot.theatreId.equals(theatre._id) // Use equals for ObjectId comparison
        );

        // Ensure slots have timings before iterating over them
        if (theatreSlots && Array.isArray(theatreSlots)) {
          theatreSlots.forEach((slot) => {
            if (slot.timings && Array.isArray(slot.timings)) {
              slot.timings.forEach((slotTiming) => {
                const slotFromTime = slotTiming.fromtime; // Correct spelling
                const slotToTime = slotTiming.totime; // Correct spelling

                // Determine if the slot should be considered available
                let isAvailable;
                console.log(
                  "today1++++++++++++++++++++++++++++++++++++++++++++",
                  slotDate
                );
                console.log(
                  "timeframeDtate1+++++++++++++++++++++++++++++",
                  new Date().toISOString().split("T")[0]
                );

                if (slotDate === new Date().toISOString().split("T")[0]) {
                  console.log("today", slotDate);
                  console.log(
                    "timeframeDtate",
                    new Date().toISOString().split("T")[0]
                  );
                  isAvailable =
                    !isSlotBooked(theatre._id, slotFromTime) &&
                    slotFromTime > currentTime;
                } else {
                  isAvailable = !isSlotBooked(theatre._id, slotFromTime);
                }

                if (isAvailable) {
                  availableSlotsCount++;
                  availableSlots.push({
                    fromTime: slotFromTime,
                    toTime: slotToTime,
                  });
                }
              });
            }
          });
        }

        // Return theatre with available slots count and timings
        return {
          ...theatre.toObject(), // Convert mongoose document to plain object
          availableSlotsCount,
          availableSlots, // Add available slots timings here
        };
      })
    );

    // Send response with theatres and available slots count
    res.status(200).json({
      success: true,
      message:
        "Theatres with available slots count and timings retrieved successfully",
      theatres: theatresWithSlotCount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

*/

// ------------------------------  NEW API FOR NEW FLOW GET ALL THEATRES ---------------------------------//
//03-09-2024  NEW GET ALL THEATERES

// exports.getAlltheatresnew = async function (req, res) {
//   try {
//     // Get slotDate from request body, default to current date
//     const slotDate =
//       req.body.slotDate || new Date().toISOString().split("T")[0];

//     const currentDate = new Date().toISOString().split("T")[0];
//     const currentTime = new Date().toLocaleTimeString("en-US", {
//       hour12: false,
//       hour: "2-digit",
//       minute: "2-digit",
//       timeZone: "Asia/Calcutta",
//     });

//     // Fetch all theatres
//     const theatres = await theatreModel
//       .find()
//       .sort({ logCreatedDate: -1 })
//       .exec();

//     // Fetch all bookings for the specified date
//     const bookings = await bookingModel
//       .find({ date: slotDate }, { time: 1, theatreId: 1 })
//       .exec();

//     // console.log(bookings,"bookings+++++++++++++++++++++++++");

//     // Flatten the bookings and split into time slots
//     // const bookedSlots = bookings.flatMap((booking) => {
//     //   if (booking.time) {
//     //     return booking.time.split(" - ").map((time) => ({
//     //       theatreId: booking.theatreId,
//     //       time,
//     //     }));
//     //   } else {
//     //     return [];
//     //   }
//     // });

//     // Fetch all slots
//     const allSlots = await slotModel.find({}).exec();

//     const convertTo24Hour = (time) => {
//       let [hour, minutePart] = time.split(":");
//       let [minute, period] = minutePart.split(" ");

//       hour = parseInt(hour, 10);
//       minute = parseInt(minute, 10);

//       if (period === "PM" && hour !== 12) {
//         hour += 12;
//       }
//       if (period === "AM" && hour === 12) {
//         hour = 0; // Midnight case
//       }

//       return hour * 60 + minute; // Return the time in minutes since midnight for easier comparison
//     };

//     // Function to check if a slot is booked
//     const isSlotBooked = (theatreId, fromTime, toTime) => {
//       console.log(fromTime, "fromTime");
//       console.log(toTime, "toTime");
//       const fromTime24 = convertTo24Hour(fromTime);
//       const toTime24 = convertTo24Hour(toTime);

//       return bookings.some((booking) => {
//         console.log(booking, "booking.timebooking.timebooking.time");
//         const [bookingFromTime, bookingToTime] = booking.time.split(" - ");

//         const bookingFromTime24 = convertTo24Hour(bookingFromTime);
//         const bookingToTime24 = convertTo24Hour(bookingToTime);

//         // Adjust for time slots spanning midnight
//         const adjustedToTime24 =
//           toTime24 < fromTime24 ? toTime24 + 1440 : toTime24;
//         const adjustedBookingToTime24 =
//           bookingToTime24 < bookingFromTime24
//             ? bookingToTime24 + 1440
//             : bookingToTime24;

//         // Check if the slots overlap
//         return (
//           booking.theatreId.toString() === theatreId.toString() &&
//           fromTime24 < adjustedBookingToTime24 &&
//           adjustedToTime24 > bookingFromTime24
//         );
//       });
//     };

//     // Process each theatre
//     const theatresWithSlotCount = await Promise.all(
//       theatres.map(async (theatre) => {
//         let availableSlotsCount = 0;
//         // let unbookedSlotsCount = 0;
//         const availableSlots = [];

//         const theatreSlots = allSlots.filter((slot) =>
//           slot.theatreId.equals(theatre._id)
//         );

//         if (theatreSlots && Array.isArray(theatreSlots)) {
//           theatreSlots.forEach((slot) => {
//             if (slot.timings && Array.isArray(slot.timings)) {
//               slot.timings.forEach((slotTiming) => {
//                 const slotFromTime = slotTiming.fromtime;
//                 const slotToTime = slotTiming.totime;

//                 const slotId = slotTiming._id;

//                 let isBooked = false;

//                 console.log(
//                   slotDate,
//                   "slotDateslotDateslotDateslotDateslotDateslotDateslotDate++++++"
//                 );
//                 console.log(currentDate, "currentDate++++++");
//                 //console.log(slotDate,"slotDateslotDateslotDateslotDateslotDateslotDateslotDate++++++");
//                 if (slotDate === currentDate) {
//                   console.log(
//                     isSlotBooked(theatre._id, slotFromTime, slotToTime),
//                     "ststus"
//                   );
//                   console.log(slotFromTime, slotToTime, "timings");

//                   isBooked =
//                     isSlotBooked(theatre._id, slotFromTime, slotToTime) ||
//                     slotFromTime <= currentTime;
//                 } else {
//                   isBooked = isSlotBooked(
//                     theatre._id,
//                     slotFromTime,
//                     slotToTime
//                   );
//                 }

//                 if (!isBooked) {
//                   availableSlotsCount++;
//                   // unbookedSlotsCount++;
//                 }

//                 availableSlots.push({
//                   fromTime: slotFromTime,
//                   toTime: slotToTime,
//                   isBooked,
//                   isActive: slotTiming.isActive,
//                   _id: slotId,
//                 });
//               });
//             }
//           });
//         }

//         return {
//           ...theatre.toObject(),
//           availableSlotsCount,
//           //unbookedSlotsCount, // Adding unbooked slots count
//           availableSlots,
//         };
//       })
//     );

//     // Send response with theatres and available slots count
//     res.status(200).json({
//       success: true,
//       message:
//         "Theatres with available slots count and timings retrieved successfully",
//       theatres: theatresWithSlotCount,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };
//-----------------------------------------------------------------------------------------------------------------//
//----------------------------------------------------------------------------------------------------------------//
//4:18pm

// exports.getAlltheatresnew = async function (req, res) {
//   try {
//     // Get slotDate from request body, default to current date
//     const slotDate =
//       req.body.slotDate || new Date().toISOString().split("T")[0];

//     const currentDate = new Date().toISOString().split("T")[0];
//     const currentTime = new Date().toLocaleTimeString("en-US", {
//       hour12: false,
//       hour: "2-digit",
//       minute: "2-digit",
//       timeZone: "Asia/Calcutta",
//     });

//     // Fetch all theatres
//     const theatres = await theatreModel
//       .find()
//       .sort({ logCreatedDate: -1 })
//       .exec();

//     console.log(slotDate, "slotDate");
//     // // Fetch all bookings for the specified date
//     // const bookings = await bookingModel
//     //   .find({ date: slotDate }, { time: 1, theatreId: 1 })
//     //   .exec();

//     // Fetch all bookings for the specified date that are either pending or completed
//     const bookings = await bookingModel
//       .find(
//         {
//           transactionStatus: { $in: ["payment-initiated", "completed"] },
//           date: slotDate,
//         },
//         { time: 1, theatreId: 1 }
//       )
//       .exec();

//     console.log("All Bookings---------------------------------++ :", bookings);

//     // Fetch all slots
//     const allSlots = await slotModel.find({}).exec();

//     // Helper function to convert time to minutes for easier comparison
//     const convertTo24Hour = (time) => {
//       let [hour, minutePart] = time.split(":");
//       let [minute, period] = minutePart.split(" ");

//       hour = parseInt(hour, 10);
//       minute = parseInt(minute, 10);

//       if (period === "PM" && hour !== 12) {
//         hour += 12;
//       }
//       if (period === "AM" && hour === 12) {
//         hour = 0; // Midnight case
//       }

//       return hour * 60 + minute; // Return the time in minutes since midnight for easier comparison
//     };

//     // Function to check if a slot is booked
//     const isSlotBooked = (theatreId, fromTime, toTime) => {
//       const fromTime24 = convertTo24Hour(fromTime);
//       const toTime24 = convertTo24Hour(toTime);

//       return bookings.some((booking) => {
//         // Ensure that booking.time is defined and contains " - "
//         if (booking.time && booking.time.includes(" - ")) {
//           const [bookingFromTime, bookingToTime] = booking.time.split(" - ");

//           const bookingFromTime24 = convertTo24Hour(bookingFromTime);
//           const bookingToTime24 = convertTo24Hour(bookingToTime);

//           // Adjust for time slots spanning midnight
//           const adjustedToTime24 =
//             toTime24 < fromTime24 ? toTime24 + 1440 : toTime24;
//           const adjustedBookingToTime24 =
//             bookingToTime24 < bookingFromTime24
//               ? bookingToTime24 + 1440
//               : bookingToTime24;

//           // Check if the slots overlap
//           return (
//             booking.theatreId.toString() === theatreId.toString() &&
//             fromTime24 < adjustedBookingToTime24 &&
//             adjustedToTime24 > bookingFromTime24
//           );
//         }
//         return false; // Return false if booking.time is invalid
//       });
//     };

//     // Process each theatre
//     const theatresWithSlotCount = await Promise.all(
//       theatres.map(async (theatre) => {
//         let availableSlotsCount = 0;
//         const availableSlots = [];

//         // Filter slots for the current theatre
//         const theatreSlots = allSlots.filter((slot) =>
//           slot.theatreId.equals(theatre._id)
//         );

//         if (theatreSlots && Array.isArray(theatreSlots)) {
//           theatreSlots.forEach((slot) => {
//             if (slot.timings && Array.isArray(slot.timings)) {
//               slot.timings.forEach((slotTiming) => {
//                 // Ensure slot timings are valid before proceeding
//                 if (slotTiming.fromtime && slotTiming.totime) {
//                   const slotFromTime = slotTiming.fromtime;
//                   const slotToTime = slotTiming.totime;

//                   const slotId = slotTiming._id;
//                   let isBooked = false;

//                   if (slotDate === currentDate) {
//                     isBooked =
//                       isSlotBooked(theatre._id, slotFromTime, slotToTime) ||
//                       slotFromTime <= currentTime;
//                   } else {
//                     isBooked = isSlotBooked(
//                       theatre._id,
//                       slotFromTime,
//                       slotToTime
//                     );
//                   }

//                   if (!isBooked) {
//                     availableSlotsCount++;
//                   }

//                   availableSlots.push({
//                     fromTime: slotFromTime,
//                     toTime: slotToTime,
//                     isBooked,
//                     isActive: slotTiming.isActive,
//                     _id: slotId,
//                   });
//                 }
//               });
//             }
//           });
//         }

//         return {
//           ...theatre.toObject(),
//           availableSlotsCount,
//           availableSlots,
//         };
//       })
//     );

//     // Send response with theatres and available slots count
//     res.status(200).json({
//       success: true,
//       message:
//         "Theatres with available slots count and timings retrieved successfully",
//       theatres: theatresWithSlotCount,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

// above is corrected i mean 4:18 below
//06-11-2024
// Helper function to convert 12-hour time (AM/PM) to 24-hour time

exports.getAlltheatresnew = async function (req, res) {
  try {
    // Get slotDate from request body, default to current date
    const slotDate =
      req.body.slotDate || new Date().toISOString().split("T")[0];

    const currentDate = new Date().toISOString().split("T")[0];
    const currentTime = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Calcutta",
    });

    // Fetch all theatres
    const theatres = await theatreModel
      .find()
      .sort({ logCreatedDate: -1 })
      .exec();

    console.log(slotDate, "slotDate");

    // Fetch ACTIVE bookings (based on status field) - EXCLUDE completed
   const activeBookings = await bookingModel
  .find({
    $and: [
      {
        $or: [
          { status: "payment-initiated" },
          { status: "booking-confirmed" },  // ✅ Sirf status dekho
        ],
      },
      { date: slotDate },
    ],
  })
  .exec();

    console.log("Active Bookings:", activeBookings.length);

    // Fetch completed bookings
   const completedBookings = await bookingModel
  .find({
    $or: [
      { status: "completed" },
      { transactionStatus: "completed" }
    ],
    date: slotDate
  })
  .exec();

    console.log("Completed Bookings:", completedBookings.length);

    // Fetch all slots
    const allSlots = await slotModel.find({}).exec();

    // Fetch slot management data
    const slotManagementData = await slotManagementModel
      .find({ date: slotDate })
      .exec();

    // Helper function to convert 12-hour time to 24-hour format
    const convert12to24 = (timeStr) => {
      if (!timeStr) return "";
      
      // Handle "9:00 AM" or "12:00 PM" format
      const [time, modifier] = timeStr.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      
      if (modifier === 'PM' && hours !== 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;
      
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    };

    // Helper function to convert booking time to 24-hour format for comparison
    const convertBookingTimeTo24 = (bookingTime) => {
      if (!bookingTime) return "";
      
      // Handle "9:00 AM - 11:30 AM" format
      const [fromPart, toPart] = bookingTime.split(' - ');
      return `${convert12to24(fromPart)} - ${convert12to24(toPart)}`;
    };

    // Helper function to convert time to minutes
    const convertToMinutes = (time) => {
      if (!time) return 0;
      let [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + (minutes || 0);
    };

    // Function to check if slot is booked by active bookings
    const isSlotBookedByActiveBooking = (theatreId, fromTime, toTime) => {
      const fromTimeMinutes = convertToMinutes(fromTime);
      const toTimeMinutes = convertToMinutes(toTime);

      return activeBookings.some((booking) => {
        if (!booking.time) return false;
        
        const bookingTime24 = convertBookingTimeTo24(booking.time);
        const [bookingFrom, bookingTo] = bookingTime24.split(' - ');
        
        const bookingFromMinutes = convertToMinutes(bookingFrom);
        const bookingToMinutes = convertToMinutes(bookingTo);

        // Handle overnight slots
        const adjustedToTime = toTimeMinutes < fromTimeMinutes ? toTimeMinutes + 1440 : toTimeMinutes;
        const adjustedBookingToTime = bookingToMinutes < bookingFromMinutes ? bookingToMinutes + 1440 : bookingToMinutes;

        return (
          booking.theatreId.toString() === theatreId.toString() &&
          fromTimeMinutes < adjustedBookingToTime &&
          adjustedToTime > bookingFromMinutes
        );
      });
    };

    // Function to check slot management
    const checkSlotInSlotManagement = (theatreId, fromTime, toTime) => {
      const fromTimeMinutes = convertToMinutes(fromTime);
      const toTimeMinutes = convertToMinutes(toTime);

      const slotMgmt = slotManagementData.find(
        (slot) =>
          slot.theatreId.toString() === theatreId.toString() &&
          convertToMinutes(slot.fromtime) === fromTimeMinutes &&
          convertToMinutes(slot.totime) === toTimeMinutes
      );

      return slotMgmt ? slotMgmt.isActive : false;
    };

    // Process each theatre
    const theatresWithSlotCount = await Promise.all(
      theatres.map(async (theatre) => {
        let availableSlotsCount = 0;
        const availableSlots = [];

        // Filter bookings for this theatre
        const theatreActiveBookings = activeBookings.filter(
          booking => booking.theatreId.toString() === theatre._id.toString()
        );
        
        const theatreCompletedBookings = completedBookings.filter(
          booking => booking.theatreId.toString() === theatre._id.toString()
        );

        // Create maps for quick lookup using 24-hour format
        const activeBookingsMap = new Map();
        theatreActiveBookings.forEach(booking => {
          if (booking.time) {
            activeBookingsMap.set(convertBookingTimeTo24(booking.time), true);
          }
        });

        const completedBookingsMap = new Map();
        theatreCompletedBookings.forEach(booking => {
          if (booking.time) {
            completedBookingsMap.set(convertBookingTimeTo24(booking.time), true);
          }
        });

        console.log(`Theatre ${theatre.name} active bookings:`, Array.from(activeBookingsMap.keys()));
        console.log(`Theatre ${theatre.name} completed bookings:`, Array.from(completedBookingsMap.keys()));

        // Get slots from Slot model first
        const theatreSlots = allSlots.filter((slot) =>
          slot.theatreId && slot.theatreId.equals(theatre._id)
        );

        if (theatreSlots && theatreSlots.length > 0) {
          theatreSlots.forEach((slot) => {
            if (slot.timings && Array.isArray(slot.timings)) {
              slot.timings.forEach((slotTiming) => {
                if (slotTiming.fromtime && slotTiming.totime) {
                  const slotFromTime = slotTiming.fromtime;
                  const slotToTime = slotTiming.totime;
                  const slotId = slotTiming._id;
                  
                  // Create slot time range in 24-hour format
                  const slotTimeRange24 = `${slotFromTime} - ${slotToTime}`;
                  
                  // Check bookings
                  const hasActiveBooking = activeBookingsMap.has(slotTimeRange24);
                  const hasCompletedBooking = completedBookingsMap.has(slotTimeRange24);
                  
                  let isBooked = false;
                  
                  if (hasActiveBooking) {
                    // Active booking exists - slot is BOOKED
                    isBooked = true;
                    console.log(`Slot ${slotTimeRange24} has ACTIVE booking - BOOKED`);
                  } 
                  else if (hasCompletedBooking) {
                    // Only completed booking - slot is AVAILABLE
                    isBooked = false;
                    console.log(`Slot ${slotTimeRange24} has COMPLETED booking - AVAILABLE`);
                  }
                  else {
                    // No booking - check other conditions
                    if (slotDate === currentDate) {
                      const currentTimeMinutes = convertToMinutes(currentTime);
                      const slotFromTimeMinutes = convertToMinutes(slotFromTime);
                      isBooked = slotFromTimeMinutes <= currentTimeMinutes;
                    }
                  }

                  // Check slot management
                  const isSlotActive = checkSlotInSlotManagement(
                    theatre._id,
                    slotFromTime,
                    slotToTime
                  );

                  if (isSlotActive && !isBooked && !hasActiveBooking) {
                    isBooked = true;
                  }

                  if (!isBooked) {
                    availableSlotsCount++;
                  }

                  availableSlots.push({
                    fromTime: slotFromTime,
                    toTime: slotToTime,
                    isBooked,
                    isActive: isSlotActive,
                    _id: slotId,
                    ...(hasActiveBooking && { debug: "Booked (active)" }),
                    ...(hasCompletedBooking && !hasActiveBooking && { debug: "Available (completed)" })
                  });
                }
              });
            }
          });
        } 
        // Fallback to theatre.availableSlots
        else if (Array.isArray(theatre.availableSlots) && theatre.availableSlots.length > 0) {
          theatre.availableSlots.forEach((slotTiming) => {
            const slotFromTime = slotTiming.fromTime;
            const slotToTime = slotTiming.toTime;
            const slotId = slotTiming._id;
            
            const slotTimeRange24 = `${slotFromTime} - ${slotToTime}`;
            
            const hasActiveBooking = activeBookingsMap.has(slotTimeRange24);
            const hasCompletedBooking = completedBookingsMap.has(slotTimeRange24);
            
            let isBooked = false;
            
            if (hasActiveBooking) {
              isBooked = true;
            }
            else if (hasCompletedBooking) {
              isBooked = false;
            }
            else {
              if (slotDate === currentDate) {
                const currentTimeMinutes = convertToMinutes(currentTime);
                const slotFromTimeMinutes = convertToMinutes(slotFromTime);
                isBooked = slotFromTimeMinutes <= currentTimeMinutes;
              }
            }

            const isSlotActive = checkSlotInSlotManagement(
              theatre._id,
              slotFromTime,
              slotToTime
            );

            if (isSlotActive && !isBooked && !hasActiveBooking) {
              isBooked = true;
            }

            if (!isBooked) {
              availableSlotsCount++;
            }

            availableSlots.push({
              fromTime: slotFromTime,
              toTime: slotToTime,
              isBooked,
              isActive: isSlotActive,
              _id: slotId,
              ...(hasActiveBooking && { debug: "Booked (active)" }),
              ...(hasCompletedBooking && !hasActiveBooking && { debug: "Available (completed)" })
            });
          });
        }

        return {
          ...theatre.toObject(),
          availableSlotsCount,
          availableSlots,
        };
      })
    );

    res.status(200).json({
      success: true,
      message: "Theatres with available slots retrieved successfully",
      theatres: theatresWithSlotCount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
//------------------ ADMIN APIS GET ALL THEATRES HOME PAGE AND SLOTBY DATE PASSING THEATREID --------//
//20th sep chnaged
//has been changed the getall theatres and getslotbydate for admin

// exports.getslotbydate21stsep = async function (req, res) {
//   try {
//     // Get slotDate and theatreId from request body
//     const { slotDate, theatreId } = req.body;

//     if (!theatreId || !slotDate) {
//       return res.status(400).json({
//         success: false,
//         message: "Please provide both theatreId and slotDate",
//       });
//     }

//     const currentDate = new Date().toISOString().split("T")[0];
//     const currentTime = new Date().toLocaleTimeString("en-US", {
//       hour12: false,
//       hour: "2-digit",
//       minute: "2-digit",
//       timeZone: "Asia/Calcutta",
//     });

//     // Fetch bookings for the specified theatre and date
//     // const bookings = await bookingModel
//     //   .find({ date: slotDate, theatreId }, { time: 1, theatreId: 1 })
//     //   .exec();

//     // Fetch all bookings for the specified date that are either pending or completed
//     const bookings = await bookingModel
//       .find(
//         {
//           date: slotDate,
//           $or: [{ status: "pending" }, { status: "completed" }],
//         },
//         { time: 1, theatreId: 1 }
//       )
//       .exec();

//     // Fetch slots for the specified theatre
//     const theatreSlots = await slotModel.find({ theatreId }).exec();

//     // Helper function to convert time to minutes for easier comparison
//     const convertTo24Hour = (time) => {
//       let [hour, minutePart] = time.split(":");
//       let [minute, period] = minutePart.split(" ");

//       hour = parseInt(hour, 10);
//       minute = parseInt(minute, 10);

//       if (period === "PM" && hour !== 12) {
//         hour += 12;
//       }
//       if (period === "AM" && hour === 12) {
//         hour = 0; // Midnight case
//       }

//       return hour * 60 + minute; // Return the time in minutes since midnight for easier comparison
//     };

//     // Function to check if a slot is booked
//     const isSlotBooked = (fromTime, toTime) => {
//       const fromTime24 = convertTo24Hour(fromTime);
//       const toTime24 = convertTo24Hour(toTime);

//       return bookings.some((booking) => {
//         if (booking.time && booking.time.includes(" - ")) {
//           const [bookingFromTime, bookingToTime] = booking.time.split(" - ");

//           const bookingFromTime24 = convertTo24Hour(bookingFromTime);
//           const bookingToTime24 = convertTo24Hour(bookingToTime);

//           const adjustedToTime24 =
//             toTime24 < fromTime24 ? toTime24 + 1440 : toTime24;
//           const adjustedBookingToTime24 =
//             bookingToTime24 < bookingFromTime24
//               ? bookingToTime24 + 1440
//               : bookingToTime24;

//           return (
//             fromTime24 < adjustedBookingToTime24 &&
//             adjustedToTime24 > bookingFromTime24
//           );
//         }
//         return false;
//       });
//     };

//     // Prepare the slots array with isBooked status
//     const slotsWithStatus = [];

//     let falseCount = 0;

//     if (theatreSlots && Array.isArray(theatreSlots)) {
//       theatreSlots.forEach((slot) => {
//         if (slot.timings && Array.isArray(slot.timings)) {
//           slot.timings.forEach((slotTiming) => {
//             if (slotTiming.fromtime && slotTiming.totime) {
//               const slotFromTime = slotTiming.fromtime;
//               const slotToTime = slotTiming.totime;

//               let isBooked = false;

//               if (slotDate === currentDate) {
//                 isBooked =
//                   isSlotBooked(slotFromTime, slotToTime) ||
//                   slotFromTime <= currentTime;
//               } else {
//                 isBooked = isSlotBooked(slotFromTime, slotToTime);
//               }

//               // If the slot is not booked, increment falseCount
//               if (!isBooked) {
//                 falseCount++;
//               }

//               slotsWithStatus.push({
//                 fromtime: slotFromTime,
//                 totime: slotToTime,
//                 isBooked,
//                 isActive: slotTiming.isActive,
//                 _id: slotTiming._id,
//               });
//             }
//           });
//         }
//       });
//     }

//     // Send response with slots
//     res.status(200).json({
//       success: true,
//       message: "Slots retrieved successfully",
//       slots: slotsWithStatus,
//       falseCount,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };
exports.getslotbydate21stsep = async function (req, res) {
  try {
    // Get slotDate and theatreId from request body
    const { slotDate, theatreId } = req.body;

    if (!theatreId || !slotDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide both theatreId and slotDate",
      });
    }

    const currentDate = new Date().toISOString().split("T")[0];
    const currentTime = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Calcutta",
    });

    // Fetch bookings for the specified theatre and date
    const bookings = await bookingModel
      .find(
        {
          date: slotDate,
          theatreId,
          $or: [{ status: "pending" }, { status: "completed" }],
        },
        { time: 1 }
      )
      .exec();

    // Fetch slots for the specified theatre
    const theatreSlots = await slotModel.find({ theatreId }).exec();

    // Helper function to convert time to minutes for easier comparison
    const convertTo24Hour = (time) => {
      let [hour, minutePart] = time.split(":");
      let [minute, period] = minutePart.split(" ");

      hour = parseInt(hour, 10);
      minute = parseInt(minute, 10);

      if (period === "PM" && hour !== 12) {
        hour += 12;
      }
      if (period === "AM" && hour === 12) {
        hour = 0; // Midnight case
      }

      return hour * 60 + minute; // Return the time in minutes since midnight for easier comparison
    };

    // Function to check if a slot is booked
    const isSlotBooked = (fromTime, toTime) => {
      const fromTime24 = convertTo24Hour(fromTime);
      const toTime24 = convertTo24Hour(toTime);

      return bookings.some((booking) => {
        if (booking.time && booking.time.includes(" - ")) {
          const [bookingFromTime, bookingToTime] = booking.time.split(" - ");
          const bookingFromTime24 = convertTo24Hour(bookingFromTime);
          const bookingToTime24 = convertTo24Hour(bookingToTime);

          const adjustedToTime24 =
            toTime24 < fromTime24 ? toTime24 + 1440 : toTime24;
          const adjustedBookingToTime24 =
            bookingToTime24 < bookingFromTime24
              ? bookingToTime24 + 1440
              : bookingToTime24;

          return (
            fromTime24 < adjustedBookingToTime24 &&
            adjustedToTime24 > bookingFromTime24
          );
        }
        return false; // Return false if booking.time is invalid
      });
    };

    // Prepare the slots array with isBooked status
    const slotsWithStatus = [];
    let falseCount = 0;

    if (theatreSlots && Array.isArray(theatreSlots)) {
      theatreSlots.forEach((slot) => {
        if (slot.timings && Array.isArray(slot.timings)) {
          slot.timings.forEach((slotTiming) => {
            if (slotTiming.fromtime && slotTiming.totime) {
              const slotFromTime = slotTiming.fromtime;
              const slotToTime = slotTiming.totime;

              let isBooked = false;

              if (slotDate === currentDate) {
                isBooked =
                  isSlotBooked(slotFromTime, slotToTime) ||
                  slotFromTime <= currentTime;
              } else {
                isBooked = isSlotBooked(slotFromTime, slotToTime);
              }

              // If the slot is not booked, increment falseCount
              if (!isBooked) {
                falseCount++;
              }

              slotsWithStatus.push({
                fromtime: slotFromTime,
                totime: slotToTime,
                isBooked,
                isActive: slotTiming.isActive,
                _id: slotTiming._id,
              });
            }
          });
        }
      });
    }

    // Send response with slots
    res.status(200).json({
      success: true,
      message: "Slots retrieved successfully",
      slots: slotsWithStatus,
      falseCount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//------------------------------------------------------------------------------------------------//
//getall theatres
exports.getAlltheatres = async function (req, res) {
  try {
    // Get slotDate from request body, default to current date
    const slotDate =
      req.body.slotDate || new Date().toISOString().split("T")[0];

    const currentDate = new Date().toISOString().split("T")[0];
    const currentTime = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Calcutta",
    });

    // Fetch all theatres
    const theatres = await theatreModel
      .find()
      .sort({ logCreatedDate: -1 })
      .exec();

    // Fetch all bookings for the specified date
    // const bookings = await bookingModel
    //   .find({ date: slotDate }, { time: 1, theatreId: 1 })
    //   .exec();

    // Fetch all bookings for the specified date that are either pending or completed
    const bookings = await bookingModel
      .find(
        {
          date: slotDate,
          $or: [
            { status: "completed" },
            { transactionStatus: "payment-intiated" },
            // { transactionStatus: "completed" },
          ],
        },
        { time: 1, theatreId: 1 }
      )
      .exec();

    console.log(bookings, "bookings");

    // Fetch all slots
    const allSlots = await slotModel.find({}).exec();

    // Helper function to convert time to minutes for easier comparison
    const convertTo24Hour = (time) => {
      let [hour, minutePart] = time.split(":");
      let [minute, period] = minutePart.split(" ");

      hour = parseInt(hour, 10);
      minute = parseInt(minute, 10);

      if (period === "PM" && hour !== 12) {
        hour += 12;
      }
      if (period === "AM" && hour === 12) {
        hour = 0; // Midnight case
      }

      return hour * 60 + minute; // Return the time in minutes since midnight for easier comparison
    };

    // Function to check if a slot is booked
    const isSlotBooked = (theatreId, fromTime, toTime) => {
      const fromTime24 = convertTo24Hour(fromTime);
      const toTime24 = convertTo24Hour(toTime);

      return bookings.some((booking) => {
        // Ensure that booking.time is defined and contains " - "
        if (booking.time && booking.time.includes(" - ")) {
          const [bookingFromTime, bookingToTime] = booking.time.split(" - ");

          const bookingFromTime24 = convertTo24Hour(bookingFromTime);
          const bookingToTime24 = convertTo24Hour(bookingToTime);

          // Adjust for time slots spanning midnight
          const adjustedToTime24 =
            toTime24 < fromTime24 ? toTime24 + 1440 : toTime24;
          const adjustedBookingToTime24 =
            bookingToTime24 < bookingFromTime24
              ? bookingToTime24 + 1440
              : bookingToTime24;

          // Check if the slots overlap
          return (
            booking.theatreId.toString() === theatreId.toString() &&
            fromTime24 < adjustedBookingToTime24 &&
            adjustedToTime24 > bookingFromTime24
          );
        }
        return false; // Return false if booking.time is invalid
      });
    };

    // Process each theatre
    const theatresWithSlotCount = await Promise.all(
      theatres.map(async (theatre) => {
        let availableSlotsCount = 0;
        const availableSlots = [];

        // Filter slots for the current theatre
        const theatreSlots = allSlots.filter((slot) =>
          slot.theatreId.equals(theatre._id)
        );

        if (theatreSlots && Array.isArray(theatreSlots)) {
          theatreSlots.forEach((slot) => {
            if (slot.timings && Array.isArray(slot.timings)) {
              slot.timings.forEach((slotTiming) => {
                // Ensure slot timings are valid before proceeding
                if (slotTiming.fromtime && slotTiming.totime) {
                  const slotFromTime = slotTiming.fromtime;
                  const slotToTime = slotTiming.totime;

                  const slotId = slotTiming._id;
                  let isBooked = false;

                  if (slotDate === currentDate) {
                    isBooked =
                      isSlotBooked(theatre._id, slotFromTime, slotToTime) ||
                      slotFromTime <= currentTime;
                  } else {
                    isBooked = isSlotBooked(
                      theatre._id,
                      slotFromTime,
                      slotToTime
                    );
                  }

                  if (!isBooked) {
                    availableSlotsCount++;
                  }

                  availableSlots.push({
                    fromTime: slotFromTime,
                    toTime: slotToTime,
                    isBooked,
                    isActive: slotTiming.isActive,
                    _id: slotId,
                  });
                }
              });
            }
          });
        }

        return {
          ...theatre.toObject(),
          availableSlotsCount,
          availableSlots,
        };
      })
    );

    // Send response with theatres and available slots count
    res.status(200).json({
      success: true,
      message:
        "Theatres with available slots count and timings retrieved successfully",
      theatres: theatresWithSlotCount,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//update transaction status in booking
// exports.updatetransacrionstatusinthebooking = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const booking = await bookingModel.findOne({ _id: req.params.id });

//     // Check if the booking has been cancelled
//     if (
//       booking.status === "cancelled" &&
//       booking.transactionStatus === "cancelled"
//     ) {
//       return res.status(406).json({
//         success: false,
//         message: "Your booking has been cancelled due to expiry.",
//       });
//     }

//     // Calculate expiry date (5 minutes after logModifiedDate)
//     const expiryDateTime = istDateTime
//       .plus({ minutes: 5 })
//       .toISO({ includeOffset: true });

//     //const bookings = await bookingModel.countDocuments({date: booking.date,time:booking.time,$or:[{transactionStatus:"payment-intiated",transactionStatus:"completed"}]});

//     const bookings = await bookingModel.countDocuments({
//       date: booking.date,
//       time: booking.time,
//       $or: [
//         { transactionStatus: "payment-intiated" },
//         { transactionStatus: "completed" },
//       ],
//       _id: { $ne: req.params.id }, // Exclude the specific booking ID
//     });

//     console.log(bookings, "bookings");

//     if (bookings > 0) {
//       res.status(400).json({
//         success: true,
//         message: "Slot Already Booked.choose Another slot",
//       });
//     } else {
//       const noteDesc = await bookingModel.findByIdAndUpdate(
//         { _id: req.params.id },
//         {
//           $set: {
//             transactionStatus: "payment-intiated",
//             expiryDateTime,
//             logModifiedDate: logDate,
//           },
//         },
//         {
//           new: true,
//         }
//       );

//       if (noteDesc) {
//         res.status(200).json({
//           success: true,
//           message: "Updated successfully",
//         });
//       } else {
//         res.status(400).json({ success: false, message: "Bad request" });
//       }
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

//date:15-10-2024
exports.updatetransacrionstatusinthebooking = async function (req, res) {
  try {
    console.log("hello");
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const booking = await bookingModel.findOne({ _id: req.params.id });

    // Check if the booking has been cancelled
    if (
      booking.status === "cancelled" &&
      booking.transactionStatus === "cancelled"
    ) {
      return res.status(406).json({
        success: false,
        message: "Your booking has been cancelled due to expiry.",
      });
    }

    // Calculate expiry date (5 minutes after logModifiedDate)
    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });

    // const bookings = await bookingModel.countDocuments({
    //   $and: [
    //     {
    //       date: booking.date,
    //       time: booking.time,
    //       $or: [
    //         { transactionStatus: "payment-initiated" },
    //         { transactionStatus: "completed" },
    //       ],
    //       _id: { $ne: req.params.id }, // Exclude the specific booking ID
    //     },
    //   ],
    // });
    const bookings = await bookingModel.countDocuments({
      $and: [
        { date: booking.date }, // Match the booking date
        { time: booking.time }, // Match the booking time
        {
          transactionStatus: { $in: ["payment-initiated", "completed"] }, // Use $in to match multiple statuses
        },
        { _id: { $ne: req.params.id } }, // Exclude the specific booking ID
      ],
    });

    console.log(bookings, "bookings");

    if (bookings > 0) {
      return res.status(400).json({
        success: true,
        message: "Slot Already Booked. Please choose another slot.",
      });
    } else {
      const noteDesc = await bookingModel.findByIdAndUpdate(
        { _id: req.params.id },
        {
          $set: {
            // transactionStatus: "payment-initiated",
            // status: "payment-initiated",
            transactionStatus: "payment-intiated",
            status: "payment-intiated",
            expiryDateTime,
            logModifiedDate: logDate,
          },
        },
        {
          new: true,
        }
      );

      if (noteDesc) {
        var charges = await chargesModel.findOne({});

        console.log(charges, "charges+++++++++++++++++");

        //res.status(200).json({ success: true, message: "Updated sucessfully" });

        // PhonePe Integration
        let tx_uuid = uniqid();
        store.set("uuid", { tx: tx_uuid });

        let normalPayLoad = {
          merchantId: "M1EC7FMR066P",
          merchantTransactionId: tx_uuid,
          merchantUserId: booking._id,
          // amount: 1 * 100,
          amount: charges.advancePayment * 100,
          redirectUrl:
            "https://api.carnivalcastle.com/v1/carnivalApi/web/checkstatusApi",
          redirectMode: "POST",
          // callbackUrl: "http://193.203.160.181:5091/callback-url/",
          callbackUrl: "https://carnivalcastle.com/payment-processing/",

          mobileNumber: req.body.userPhone,
          paymentInstrument: {
            type: "PAY_PAGE", // Payment type
          },
        };

        console.log(normalPayLoad);

        let saltKey = "b3440f59-a2db-4daf-af7e-b1de9596ac75"; // Your salt key
        let saltIndex = 1; // Salt index

        // Create base64 string from payload
        let bufferObj = Buffer.from(JSON.stringify(normalPayLoad), "utf8");
        let base64String = bufferObj.toString("base64");

        // Create string to be hashed
        let string = base64String + "/pg/v1/pay" + saltKey;

        // Hash the string using SHA256
        let sha256_val = sha256(string);

        // Create checksum
        let checksum = sha256_val + "###" + saltIndex;

        console.log(checksum);

        // Make the request to PhonePe
        axios
          .post(
            "https://api.phonepe.com/apis/hermes/pg/v1/pay",
            {
              request: base64String,
            },
            {
              headers: {
                "Content-Type": "application/json",
                "X-VERIFY": checksum,
                accept: "application/json",
              },
            }
          )
          .then((response) => {
            console.log(response.data); // Handle success response
            // res.status(200).json({
            //   success: true,
            //   message: "Updated successfully and payment initiated.",
            //   data: response.data,
            // });
            res.status(200).json(response.data);
          })
          .catch((error) => {
            console.log(error); // Handle error response

            res.status(500).json({
              success: false,
              message: "Payment initiation failed.",
              error: error.message,
            });
          });
      } else {
        res.status(400).json({ success: false, message: "Bad request" });
      }
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};


// Initialize Razorpay client with your keys
const razorpay = new Razorpay({
  key_id: "rzp_live_Y6B4q92i8zx52Q",
  key_secret: "s0AVp8JkYfwTtPrJPELrV5sB",
});

exports.updatetransacrionstatusinthebookingForRazorPay = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const booking = await bookingModel.findOne({ _id: req.params.id });
    if (!booking) {
      console.log("Booking not found for ID:", req.params.id);
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (
      booking.status === "cancelled" &&
      booking.transactionStatus === "cancelled"
    ) {
      console.log("Booking already cancelled:", req.params.id);
      return res.status(406).json({
        success: false,
        message: "Your booking has been cancelled due to expiry.",
      });
    }

    const conflictingBookingsCount = await bookingModel.countDocuments({
      $and: [
        { date: booking.date },
        { time: booking.time },
        {
          transactionStatus: { $in: ["payment-initiated", "completed"] },
        },
        { _id: { $ne: req.params.id } },
      ],
    });

    if (conflictingBookingsCount > 0) {
      console.log("Slot already booked:", booking.date, booking.time);
      return res.status(400).json({
        success: false,
        message: "Slot Already Booked. Please choose another slot.",
      });
    }

    const expiryDateTime = istDateTime.plus({ minutes: 5 }).toISO({ includeOffset: true });

    const updatedBooking = await bookingModel.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          transactionStatus: "payment-initiated",
          status: "payment-initiated",
          expiryDateTime,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    if (!updatedBooking) {
      console.log("Failed to update booking:", req.params.id);
      return res.status(400).json({ success: false, message: "Failed to update booking" });
    }

    // ✅ Hardcoded amount ₹100 (i.e., 10000 paise)
const amountInPaise = 100; // ₹1

    console.log("Creating Razorpay order for booking ID:", updatedBooking._id);
    console.log("Amount (in paise):", amountInPaise);

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${updatedBooking._id}`,
      payment_capture: 1,
    };

    const order = await razorpay.orders.create(options);

    console.log("Razorpay order created:", order.id);

    return res.status(200).json({
      success: true,
      message: "Booking updated and Razorpay order created.",
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      bookingId: updatedBooking._id,
      receipt: order.receipt,
    });

  } catch (error) {
    console.error("❌ Error in Razorpay or booking logic:", {
      message: error.message,
      stack: error.stack,
      razorpayError: error.error,
    });

    return res.status(500).json({
      success: false,
      message: "Something went wrong while processing Razor pay payment.",
      error: error.message,
      stack: error.stack,
      razorpayError: error.error || null,
    });
  }
};

//----------------------- CHECK STATUS API @ PHONEPAY ------------------------------------//
exports.checkstatusApi = async function (req, res) {
  try {
    const { DateTime } = require("luxon");
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    console.log(req.body, "merchantUserId");

    if (
      req.body.code === "PAYMENT_SUCCESS" &&
      req.body.merchantId &&
      req.body.transactionId &&
      req.body.providerReferenceId
    ) {
      if (req.body.transactionId) {
        //+++++++++++++++++++++++++++++++++++++++++++++++++++++
        let saltKey = "b3440f59-a2db-4daf-af7e-b1de9596ac75";
        let saltIndex = 1;
        //++++++++++++++++++++++++++++++++++++++++++++++++++++++
        let surl =
          "https://api.phonepe.com/apis/hermes/pg/v1/status/" +
          req.body.merchantId +
          "/" +
          req.body.transactionId;
        console.log(surl);
        //+++++++++++++++++++++++++++++++++++++++++++++++++++++
        let string =
          "/pg/v1/status/" +
          req.body.merchantId +
          "/" +
          req.body.transactionId +
          saltKey;
        //+++++++++++++++++++++++++++++++++++++++++++++++++++++
        let sha256_val = sha256(string);
        let checksum = sha256_val + "###" + saltIndex;

        //+++++++++++++++++++++++++++++++++++++++++++++++++++++
        //console.log(checksum);
        //+++++++++++++++++++++++++++++++++++++++++++++++++++++

        axios
          .get(surl, {
            headers: {
              "Content-Type": "application/json",
              "X-VERIFY": checksum,
              "X-MERCHANT-ID": req.body.merchantId,
              accept: "application/json",
            },
          })
          .then(async function (response) {
            console.log("response.data");
            console.log(response.data);
            if (response.data.success === true) {
              const invoiceNo = `IN${DateTime.now().toMillis()}`;

              const ts = await bookingModel.updateOne(
                { transactionId: req.body.transactionId },
                {
                  $set: {
                    status: "booking-confirmed",
                    transactionStatus: "completed",
                    paymentTransactionId: req.body.transactionId,
                    logModifiedDate: logDate,
                    invoice: "uploads/invoices/" + invoiceNo + ".pdf",
                  },
                },
                { new: true }
              );
              const booking = await bookingModel.findOne({
                transactionId: req.body.transactionId,
              });

              let paymentRecord = await paymentModel.findOne({
                bookingId: booking._id,
              });

              let paymentData = {
                couponAmount: paymentRecord.couponAmount,
                advancePayment: paymentRecord.advancePayment,
                extraPersonPrice: paymentRecord.extraPersonPrice,
              };
              console.log(
                booking.products,
                "invoice ---------------------[products"
              );
              // Generate invoice

              const saveInvoice = {
                invoiceNumber: invoiceNo,
                Date: logDate.slice(0, 10),
                booking: {
                  couponAmount: booking.couponAmount,
                  date: booking.date,
                  time: booking.time,
                  orderId: booking.orderId,
                  occasionName: booking.occasionName,
                  theatreName: booking.theatreName,
                  totalPrice: booking.totalPrice,
                  userName: booking.userName,
                  userEmail: booking.userEmail,
                  type: booking.type,
                  userPhone: booking.userPhone,
                  theatrePrice: booking.theatrePrice,
                  occasionPrice: booking.occasionPrice,
                  subTotal: booking.subTotal,
                  remainingAmount: booking.remainingAmount,
                  theatrePriceIncluded: booking.theatrePriceIncluded,
                  planName: booking.planName,
                  planOfferPrice: booking.planOfferPrice,
                  products: booking.products,
                  paymentRecord: paymentData,
                  extraAddedPersons: booking.extraAddedPersons,
                  extraPersonPrice: booking.extraPersonPrice,
                  extraPersonPrice: booking.extraPersonPrice,
                  advancePayment: booking.advancePayment,
                  //13-12-20424
                  noOfPersons: booking.noOfPersons,
                  personName: booking.personName,
                },
              };
              // Generate PDF invoice
              const invoicePath = await newgenerateInvoice(
                saveInvoice,
                booking._id
              );
              console.log("Invoice generated:", invoicePath);

              // Send invoice email to the user
              // const transporter = nodemailer.createTransport({
              //   service: "gmail",
              //   auth: {
              //     user: process.env.EMAIL_FROM,
              //     pass: process.env.EMAIL_PASSWORD,
              //   },
              // });

              // const templatePath = path.join(
              //   __dirname,
              //   "../../views/invoiceTem.ejs"
              // );
              // const template = fs.readFileSync(templatePath, "utf-8");

              

              // const mailOptions = {
              //   from: process.env.EMAIL_FROM,
              //   to: booking.userEmail, // You can modify this if needed
              //   //  to: "shivaprasad.digitalraiz@gmail.com",
              //   subject: `Your Invoice: ${invoiceNo}`,
              //   html: ejs.render(template, saveInvoice),
              //   attachments: [
              //     {
              //       filename: `${invoiceNo}.pdf`,
              //       path: invoicePath,
              //       contentType: "application/pdf",
              //     },
              //   ],
              // };

              // transporter.sendMail(mailOptions, function (error, info) {
              //   if (error) {
              //     console.error("Error sending email:", error);
              //   } else {
              //     console.log("Email sent successfully:", info.response);
              //   }
              // });
              if (booking.create_type == "web") {
                const url =
                  `https://carnivalcastle.com/payment-success?id=` +
                  booking._id;
                return res.redirect(url);
              } else {
                return res.status(200).json({
                  success: true,
                  message: "Payment and invoice updated successfully",
                });
              }
            } else {
              const ts = await bookingModel.findOneAndUpdate(
                { transactionId: req.body.transactionId },
                {
                  $set: {
                    transactionStatus: "cancelled",
                    logModifiedDate: logDate,
                  },
                },
                { new: true }
              );
              const url = `https://carnivalcastle.com/payment-fail`;

              return res.redirect(url);
            }
          })
          .catch(async function (error) {
            const ts = await bookingModel.findOneAndUpdate(
              { transactionId: req.body.transactionId },
              {
                $set: {
                  transactionStatus: "cancelled",
                  logModifiedDate: logDate,
                },
              },
              { new: true }
            );
            console.log(error);

            // const url = `http://193.203.160.181:3014/failure`;
            const url = `https://carnivalcastle.com/payment-fail`;
            return res.redirect(url);
          });
      } else {
        console.log("error3");

        const ts = await bookingModel.findOneAndUpdate(
          { transactionId: req.body.transactionId },
          {
            $set: {
              transactionStatus: "cancelled",
              logModifiedDate: logDate,
            },
          },
          { new: true }
        );

        // res.status(400).json({ success: false, message: "Invalid Transaction Id" });
        // const url = `http://193.203.160.181:3014/failure`;
        const url = `https://carnivalcastle.com/payment-fail`;
        return res.redirect(url);
      }
    } else {
      const ts = await bookingModel.findOneAndUpdate(
        { transactionId: req.body.transactionId },
        {
          $set: {
            transactionStatus: "cancelled",
            logModifiedDate: logDate,
          },
        },
        { new: true }
      );
      console.log("error4");
      // res.status(400).json({ success: false, message: "Payment Failed.Please try again" });
      //const url = `http://193.203.160.181:3014/failure`;

      const url = `https://carnivalcastle.com/payment-fail`;
      return res.redirect(url);
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
