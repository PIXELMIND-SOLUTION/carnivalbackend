// importing models
const theatreModel = require("../../model/theatre");
const bookingModel = require("../../model/booking");
const extraPersonModel = require("../../model/etrapersons");
const { DateTime } = require("luxon");

// update the booking

exports.updatebookingforextrapersons = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    console.log(req.body);

    const booking = await bookingModel.findOne({
      _id: req.body.bookingId,
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Fetch the theatre document to get extraPersonprice
    const theatre = await theatreModel.findOne(
      { _id: booking.theatreId }, // Use theatreId from booking
      { extraPersonprice: 1 }
    );

    if (!theatre) {
      return res
        .status(404)
        .json({ success: false, message: "Theatre not found" });
    }

    // Parse and validate input values
    let additionalPersons = Number(req.body.noOfPersons);
    if (additionalPersons < 0) {
      additionalPersons = 0;
    }

    // Fetch the extraPersonprice from the theatre document (price per head)
    const extraPersonPricePerHead = Number(theatre.extraPersonprice);
    if (extraPersonPricePerHead < 0) {
      extraPersonPricePerHead = 0;
    }

    // Calculate the total additional price for the new persons
    const addOnPersonsPrice = additionalPersons * extraPersonPricePerHead;

    // Calculate the new number of persons and total price
    const currentNoOfPersons = booking.noOfPersons || 0;
    const newNoOfPersons = currentNoOfPersons + additionalPersons;
    const currentTotalPrice = booking.totalPrice || 0;
    const newTotalPrice = Number(
      (currentTotalPrice + addOnPersonsPrice).toFixed(2)
    );

    const update = await bookingModel.findOneAndUpdate(
      { _id: req.body.bookingId },
      {
        $set: {
          // extraPersonPrice: validExtraPersonPricePerHead,
          noOfPersons: newNoOfPersons,
          totalPrice: newTotalPrice,
          addOnPersonsPrice: addOnPersonsPrice,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (update) {
      const newExtraPerson = new extraPersonModel({
        bookingId: req.body.id,
        noOfPersons: additionalPersons,
        addOnPersonsPrice: addOnPersonsPrice,
        extraPersonPrice: req.body.extraPersonPrice,
        totalPrice: newTotalPrice,
        //for refernce to know for which booking number the number of persons and price added
        previousTotalPrice: booking.totalPrice,
        theatreId: booking.theatreId,
        theatreName: booking.theatreName,
        bookingOrderId: booking.orderId,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
        // noOfPersons: req.body.noOfPersons,
        //addOnPersonsPrice: req.body.addOnPersonsPrice,
        // totalPrice: booking.totalPrice,
      });

      await newExtraPerson.save();

      res.status(200).json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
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
