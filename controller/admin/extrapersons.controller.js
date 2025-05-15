// importing models
const theatreModel = require("../../model/theatre");
const bookingModel = require("../../model/booking");
const extraPersonModel = require("../../model/etrapersons");
const { DateTime } = require("luxon");

exports.updatebookingforextrapersons = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    console.log(req.body);

    // Find the existing booking
    const booking = await bookingModel.findOne({
      _id: req.body.bookingId,
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Fetch the theatre details for extraPersonPrice
    const theatre = await theatreModel.findOne(
      { _id: booking.theatreId },
      { extraPersonPrice: 1 }
    );

    if (!theatre) {
      return res
        .status(404)
        .json({ success: false, message: "Theatre not found" });
    }

    // Set the extra person price per head (399 per person, this can be modified)
    const extraPersonPricePerHead = theatre.extraPersonPrice || 399;  // Default to 399 per extra person if not found in theatre model

    // Parse and validate input values
    let additionalPersons = Number(req.body.noOfExtraPersons);
    let addOnPersonsPrice = 0;
    let newExtraAddedPersons = booking.extraAddedPersons || 0;
    let newNoOfPersons = booking.noOfPersons || 0;
    let currentTotalPrice = booking.totalPrice || 0;
    let currentSubTotal = booking.subTotal || 0;

    // 1. Increment Logic: Add Extra Persons
    if (additionalPersons > 0) {
      addOnPersonsPrice = additionalPersons * extraPersonPricePerHead;
      newExtraAddedPersons += additionalPersons;
      newNoOfPersons += additionalPersons; // Increase the number of persons
    }
    
    // 2. Decrement Logic: Remove Extra Persons
    else if (additionalPersons < 0) {
      const personsToRemove = Math.abs(additionalPersons);
      
      // Ensure extraAddedPersons does not go below 0
      if (newExtraAddedPersons >= personsToRemove) {
        addOnPersonsPrice = -personsToRemove * extraPersonPricePerHead;
        newExtraAddedPersons -= personsToRemove;
        newNoOfPersons -= personsToRemove; // Decrease the number of persons
      } else {
        return res.status(400).json({
          success: false,
          message: "Cannot decrement more than the current extra persons.",
        });
      }
    }

    // Ensure noOfPersons does not go below 0 when decrementing
    if (newNoOfPersons < 0) {
      newNoOfPersons = 0;
    }

    // Calculate the new total price and subTotal
    const newTotalPrice = Number((currentTotalPrice + addOnPersonsPrice).toFixed(2));
    const newSubTotal = Number((currentSubTotal + addOnPersonsPrice).toFixed(2));

    // Calculate the new remaining amount
    const advancePayment = booking.advancePayment || 0;
    const newRemainingAmount = newTotalPrice - advancePayment;

    // Update the booking with new values, including extraAddedPersons and extraPersonPrice
    const update = await bookingModel.findOneAndUpdate(
      { _id: req.body.bookingId },
      {
        $set: {
          noOfPersons: newNoOfPersons,  // Updated noOfPersons reflecting both original and extra persons
          totalPrice: newTotalPrice,
          subTotal: newSubTotal,  // Updated subTotal here
          totalExtraPersonPrice: newExtraAddedPersons * extraPersonPricePerHead,  // Adjust totalExtraPersonPrice
          extraPersonPrice: extraPersonPricePerHead,  // Default extra person price
          extraAddedPersons: newExtraAddedPersons,  // Increment or Decrement extraAddedPersons here
          remainingAmount: newRemainingAmount,  // Update the remaining amount
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    if (update) {
      // Create a new record for the extra persons added or removed
      const newExtraPerson = new extraPersonModel({
        bookingId: req.body.bookingId, // Use the bookingId directly from request body
        noOfPersons: additionalPersons,
        addOnPersonsPrice: addOnPersonsPrice,
        extraPersonPrice: extraPersonPricePerHead,  // Add the price per extra person
        totalPrice: newTotalPrice,
        previousTotalPrice: booking.totalPrice,
        theatreId: booking.theatreId,
        theatreName: booking.theatreName,
        bookingOrderId: booking.orderId,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });

      // Save the extra person record
      await newExtraPerson.save();

      // Send the updated booking data in the response, including extraAddedPersons and extraPersonPrice
      res.status(200).json({
        success: true,
        message: "Updated successfully",
        booking: {
          _id: update._id,
          orderId: update.orderId,
          date: update.date,
          time: update.time,
          theatreId: update.theatreId,
          theatreName: update.theatreName,
          noOfPersons: update.noOfPersons,  // Updated noOfPersons reflecting both original and extra persons
          totalPrice: update.totalPrice,
          subTotal: update.subTotal,  // Include updated subTotal in the response
          totalExtraPersonPrice: update.totalExtraPersonPrice,  // Adjusted total extra person price
          extraPersonPrice: extraPersonPricePerHead,  // Default price of 399 per extra person
          extraAddedPersons: update.extraAddedPersons,  // Number of extra persons added (now incremented or decremented properly)
          remainingAmount: update.remainingAmount,  // Updated remaining amount
          logModifiedDate: update.logModifiedDate,
          logCreatedDate: update.logCreatedDate,
          userName: update.userName,
          userEmail: update.userEmail,
          userPhone: update.userPhone,
          status: update.status,
          cashType: update.cashType,
          paymentType: update.paymentType,
          advancePayment: update.advancePayment,
          decoration: update.decoration,
          age: update.age,
          type: update.type,
          couponCode: update.couponCode,
          couponAmount: update.couponAmount,
        },
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};




// GET ALL ADDON PERSON PRICES FOR PENDING BOOKINGS
exports.getalladdonpersonprices = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ bookingOrderId: regex }],
      };
    }
    console.log(condition);

    const addonextrapersons = await extraPersonModel
      .find(condition)
      .sort({ logCreatedDate: -1 });

    res.status(200).json({
      succcess: true,
      message: "Food categories have been retrived successfully",
      addonextrapersons: addonextrapersons,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
  }
};

//--------------------- calculation backend-----------------------//
// update the booking
// exports.updatebookingforextrapersons = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });
//     console.log(req.body);

//     const booking = await bookingModel.findOne({
//       _id: req.body.bookingId,
//     });

//     // Convert to numbers
//     const noOfPersons = Number(req.body.noOfPersons);
//     const extraPersonPrice = Number(req.body.extraPersonPrice);

//     // Calculate addOnPersonsPrice
//     const addOnPersonsPrice = noOfPersons * extraPersonPrice;

//     // Update totalPrice by adding addOnPersonsPrice
//     const existingBooking = await bookingModel.findById(req.body.bookingId);
//     const totalPrice = (existingBooking.totalPrice || 0) + addOnPersonsPrice;

//     // Update the booking
//     const update = await bookingModel.findOneAndUpdate(
//       { _id: req.body.bookingId },
//       {
//         $set: {
//           noOfPersons: noOfPersons,
//           extraPersonPrice: extraPersonPrice,
//           totalPrice: totalPrice,
//           addOnPersonsPrice: addOnPersonsPrice,
//           logModifiedDate: logDate,
//         },
//       },
//       { new: true }
//     );

//     if (update) {
//       // Store details in extraPersonModel
//       const newExtraPerson = new extraPersonModel({
//         bookingId: req.body.id,
//         noOfPersons: noOfPersons,
//         extraPersonPrice: extraPersonPrice,
//         totalPrice: totalPrice,
//         addOnPersonsPrice: addOnPersonsPrice,
//         theatreId: booking.theatreId,
//         theatreName: booking.theatreName,
//         bookingOrderId: booking.orderId,
//         logCreatedDate: logDate,
//       });

//       await newExtraPerson.save();

//       res.status(200).json({ success: true, message: "Updated successfully" });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };
