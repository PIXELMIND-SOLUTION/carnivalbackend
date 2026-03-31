// importing models
const theatreModel = require("../../model/theatre");
const planModel = require("../../model/plan");
const slotsModel = require("../../model/slots");
const occasionModel = require("../../model/occasion");
const bookingModel = require("../../model/booking");
const paymentModel = require("../../model/payments");
const couponModel = require("../../model/coupon");
const productModel = require("../../model/product");
const userModel = require("../../model/user");
const cartitemModel = require("../../model/cartitem");
const { DateTime } = require("luxon");
const product = require("../../model/product");
const cron = require("node-cron");
const adminModel = require("../../model/admin");
const staffModel = require("../../model/staff");
//var store = require("store");
var axios = require("axios");
const ejs = require("ejs");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const ObjectId = mongoose.Types.ObjectId;
var sha256 = require("sha256");
var uniqid = require("uniqid");
var store = require("store");
const nodemailer = require("nodemailer");
const chargesModel = require("../../model/charges");
const slotManagementModel = require("../../model/slotmanagenent");
const Razorpay = require("razorpay");

const RedeemAmount = require("../../model/RedeemAmount");


//var sha256 = require("sha256");
//var uniqid = require("uniqid");
const { generateInvoice } = require("../../controller/web/invoice.controller");
const {
  newgenerateInvoice,
} = require("../../controller/web/invoice.controller");

require("dotenv").config();

const booking = require("../../model/booking");
const { default: NotificationModel } = require("../../model/NotificationModel");
const user = require("../../model/user");

//mail transporter
const sendMail = async (mailOptions) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  try {
    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
  } catch (error) {
    console.log(error);
  }
};

//1 step add booking
exports.addbooking = async function (req, res) {
  try {
    console.log(req.userId, "req.userIds");
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Calculate expiry date (5 minutes after logModifiedDate)
    const expiryDateTime = istDateTime.plus({ minutes: 5 }).toISO({ includeOffset: true });

    // Fetch theatre
    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1, offerPrice: 1, theatrePriceIncluded: 1, maxPeople: 1 }
    );

    // Fetch coupon
    const coupon = req.body.couponId
      ? await couponModel.findOne(
          { _id: req.body.couponId },
          { name: 1, amount: 1, couponCode: 1 }
        )
      : null;

    // Check referred code if provided
    let referredBy = null;
    if (req.body.referredCode) {
      const referrer = await userModel.findOne(
        { referralCode: req.body.referredCode },
        { _id: 1, name: 1 }
      );
      if (referrer) {
        referredBy = referrer._id;
      }
    }

    // If admin
    const admin = await adminModel.findOne({ _id: new ObjectId(req.userId) });
    const staff = await staffModel.findOne(
      { _id: new ObjectId(req.userId) },
      { name: 1 }
    );

    // Get last booking based on bookingSource if needed
    let filter = {};
    if (req.body.bookingSource === 'BingEnjoy') {
      filter = { orderId: /^BING/ };
    } else {
      filter = { orderId: /^CRNVL/ };
    }

    const lastBooking = await bookingModel.findOne(filter).sort({ _id: -1 });
    let nextOrderNumber = 1;
    
    if (lastBooking && lastBooking.orderId) {
      const lastOrderId = lastBooking.orderId;
      // For BING prefix
      if (req.body.bookingSource === 'BingEnjoy' && lastOrderId.startsWith("BING") && lastOrderId.length === 9) {
        const numPart = lastOrderId.substring(4);
        const num = parseInt(numPart);
        if (!isNaN(num)) nextOrderNumber = num + 1;
      }
      // For CRNVL prefix
      else if (!req.body.bookingSource || req.body.bookingSource !== 'BingEnjoy') {
        if (lastOrderId.startsWith("CRNVL") && lastOrderId.length === 10) {
          const numPart = lastOrderId.substring(5);
          const num = parseInt(numPart);
          if (!isNaN(num)) nextOrderNumber = num + 1;
        }
      }
    }

    // Generate orderId based on bookingSource
    let orderId;
    if (req.body.bookingSource === 'BingEnjoy') {
      orderId = "BING" + String(nextOrderNumber).padStart(5, "0");
    } else {
      orderId = "CRNVL" + String(nextOrderNumber).padStart(5, "0");
    }

    let bookingObj;

    const existingBooking = req.body.bookingId
      ? await bookingModel.findOne({ _id: req.body.bookingId })
      : null;

    if (existingBooking) {
      if (existingBooking.status === "cancelled") {
        return res.status(406).json({
          success: false,
          message: "Your booking has been cancelled due to expiry.",
        });
      }
    } else if (req.body.bookingId) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const extraAddedPersons =
      req.body.noOfPersons > theatre.maxPeople
        ? req.body.noOfPersons - theatre.maxPeople
        : 0;

    if (req.body.bookingId) {
      // Update existing booking
      const updateData = {
        date: req.body.date,
        time: req.body.time,
        theatreId: req.body.theatreId,
        theatreName: theatre ? theatre.name : "",
        theatrePrice: req.body.theatrePrice,
        couponId: req.body.couponId || null,
        couponCode: coupon ? coupon.couponCode : "",
        couponAmount: req.body.couponAmount,
        totalPrice: req.body.totalPrice,
        userName: req.body.userName,
        userEmail: req.body.userEmail,
        userPhone: req.body.userPhone,
        decoration: req.body.decoration,
        noOfPersons: req.body.noOfPersons,
        advancePayment: req.body.advancePayment,
        logModifiedDate: logDate,
        adminId: admin ? req.userId : null,
        adminName: admin ? admin.name : "",
        staffId: staff ? req.userId : null,
        staffName: staff ? staff.name : "",
        cashType: req.body.cashType,
        paymentType: req.body.paymentType,
        expiryDateTime: expiryDateTime,
        subTotal: req.body.subTotal,
        remainingAmount: req.body.remainingAmount,
        extraAddedPersons,
        bookingSource: req.body.bookingSource || "",
        heardFrom: req.body.heardFrom || "",
        referredCode: req.body.referredCode || null, // Changed from referralCode to referredCode
        referredBy: referredBy, // Store referrer ID
      };

      await bookingModel.updateOne(
        { _id: new ObjectId(req.body.bookingId) },
        { $set: updateData }
      );

      // Update or create user
      let userObj = await userModel.findOne({ bookingId: req.body.bookingId });
      if (userObj) {
        userObj.name = req.body.userName;
        userObj.email = req.body.userEmail;
        userObj.phone = req.body.userPhone;
        userObj.logModifiedDate = logDate;
        if (req.body.referredCode) {
          userObj.referralCode = req.body.referredCode;
        }
      } else {
        userObj = new userModel({
          name: req.body.userName,
          email: req.body.userEmail,
          phone: req.body.userPhone,
          bookingId: req.body.bookingId,
          orderId: orderId,
          userId: req.body.userId,
          logCreatedDate: logDate,
          logModifiedDate: logDate,
          referralCode: generateReferralCode(),
        });
      }
      await userObj.save();
    } else {
      // New booking
      bookingObj = new bookingModel({
        date: req.body.date,
        time: req.body.time,
        orderId,
        theatreId: req.body.theatreId,
        theatreName: theatre ? theatre.name : "",
        theatrePrice: req.body.theatrePrice,
        couponId: req.body.couponId || null,
        couponCode: coupon ? coupon.couponCode : "",
        couponAmount: req.body.couponAmount,
        totalPrice: req.body.totalPrice,
        type: req.body.type,
        status: req.body.status,
        userName: req.body.userName,
        userEmail: req.body.userEmail,
        userPhone: req.body.userPhone,
        decoration: req.body.decoration,
        noOfPersons: req.body.noOfPersons,
        age: req.body.age,
        advancePayment: req.body.advancePayment,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
        expiryDateTime: expiryDateTime,
        adminId: admin ? req.userId : null,
        adminName: admin ? admin.name : "",
        staffId: staff ? req.userId : null,
        staffName: staff ? staff.name : "",
        cashType: req.body.cashType,
        paymentType: req.body.paymentType,
        subTotal: req.body.subTotal,
        remainingAmount: req.body.remainingAmount,
        extraAddedPersons,
        bookingSource: req.body.bookingSource,
        heardFrom: req.body.heardFrom || "",
        referredCode: req.body.referredCode || null, // Changed from referralCode to referredCode
        referredBy: referredBy, // Store referrer ID
      });

      await bookingObj.save();

      const userObj = new userModel({
        name: req.body.userName,
        email: req.body.userEmail,
        phone: req.body.userPhone,
        bookingId: bookingObj._id,
        orderId: orderId,
        userId: req.body.userId,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
        referralCode: generateReferralCode(),
      });
      await userObj.save();
    }

    res.status(200).json({
      success: true,
      message: "Booking processed successfully",
      bookingId: bookingObj ? bookingObj._id : req.body.bookingId,
      bookingSource: req.body.bookingSource,
      heardFrom: req.body.heardFrom || "",
      referredCode: req.body.referredCode || null, // Changed from referralCode to referredCode
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};


//2 step: updating the occassion for the above booking
exports.updatebookingforoccasion = async function (req, res) {
  try {
    const {
      bookingId,
      occasionId,
      personName,
      totalPrice,
      remainingAmount,
      subTotal,
    } = req.body;

    // Ensure bookingId and occasionId are provided and valid
    if (!bookingId || !occasionId) {
      return res.status(400).json({
        success: false,
        message: "Booking ID and Occasion ID are required.",
      });
    }

    // Check if a bookingId is provided to handle updates
    const existingBooking = await bookingModel.findOne({
      _id: bookingId,
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check if the booking has been cancelled
    if (existingBooking.status === "cancelled") {
      return res.status(406).json({
        success: false,
        message: "Your booking has been cancelled due to expiry.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch occasion details
    const occasion = await occasionModel.findOne(
      { _id: occasionId },
      { name: 1, price: 1 }
    );
    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });

    // Proceed with the update if the occasion exists
    const updatedBooking = await bookingModel.findByIdAndUpdate(
      bookingId,
      {
        $set: {
          occasionId: occasionId,
          personName: personName,
          occasionName: occasion ? occasion.name : "",
          occasionPrice: occasion ? occasion.price : 0,
          totalPrice: totalPrice,
          remainingAmount: remainingAmount,
          subTotal: subTotal,
          logModifiedDate: logDate,
          expiryDateTime: expiryDateTime,
        },
      },
      { new: true }
    );

    if (updatedBooking) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
        bookingId: updatedBooking._id,
      });
    } else {
      res
        .status(400)
        .json({ success: false, message: "Update failed. Please try again." });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

//3  step: updating only the cakes for the above booking
exports.updatebookingcakes = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });

    const bookingdata = await bookingModel.findOne({ _id: req.body.bookingId });

    console.log("Fetched Booking Data--------------------------:", bookingdata);

    // Check if bookingdata and products exist
    if (!bookingdata) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Check if the booking has been cancelled
    if (bookingdata.status === "cancelled") {
      return res.status(406).json({
        success: false,
        message: "Your booking has been cancelled due to expiry.",
      });
    }

    let processedProducts =
      bookingdata.products?.filter((product) => product.type !== "cake") || [];

    console.log(
      "Products after filtering out cakes------------:",
      processedProducts
    );

    // Add new products
    processedProducts = [...processedProducts, ...req.body.products];

    console.log(
      "Processed Products after adding new products-------------------:",
      processedProducts
    );

    const updatedBookingCakes = await bookingModel.findByIdAndUpdate(
      req.body.bookingId,
      {
        $set: {
          products: processedProducts,
          // totalPrice: req.body.totalPrice,
          // subTotal: req.body.subTotal,
          // remainingAmount: req.body.remainingAmount,
          // cakes: JSON.parse(req.body.cakes),
          expiryDateTime: expiryDateTime,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    if (updatedBookingCakes) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
        bookingId: updatedBookingCakes._id,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//4  step: updating only the addon products for the above booking
exports.updatebookingforaddons = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });

    const bookingdata = await bookingModel.findOne({ _id: req.body.bookingId });

    // Check if bookingdata and products exist
    if (!bookingdata) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Check if the booking has been cancelled
    if (bookingdata.status === "cancelled") {
      return res.status(406).json({
        success: false,
        message: "Your booking has been cancelled due to expiry.",
      });
    }

    let processedProducts =
      bookingdata.products?.filter((product) => product.type !== "other") || [];

    // Add new products
    processedProducts = [...processedProducts, ...req.body.products];

    const updatedBookingCakes = await bookingModel.findByIdAndUpdate(
      req.body.bookingId,
      {
        $set: {
          products: processedProducts,
          // totalPrice: req.body.totalPrice,
          // addons: JSON.parse(req.body.addons),
          // subTotal: req.body.subTotal,
          // remainingAmount: req.body.remainingAmount,
          expiryDateTime: expiryDateTime,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    if (updatedBookingCakes) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
        bookingId: updatedBookingCakes._id,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

/*
//5 step: updating  the payments  and invoice and sent the email for the user for the above booking
exports.updatebookingforPayment = async function (req, res) {
  try {
    console.log(req.body);
    const {
      bookingId,
      transactionId,
      totalPrice,
      advancePayment,
      extraPersonPrice,
      couponId,
      couponAmount,
      extraAddedPersonsForTheatre,
      paymentType,
      cashType,
      remainingAmount,
      theatrePrice,
      subTotal,
    } = req.body;
    var vstatus="";
    var transactionStatus="";

    console.log(cashType,"cashType+++++++++");



    vstatus = "booking-confirmed";
    transactionStatus="completed";

    // if(cashType === "cash")
    // {
    //   vstatus = "booking-confirmed";
    //    transactionStatus="completed";
    // }
    // else
    // {
    //   vstatus = "payment-intiated";
    //   transactionStatus="payment-intiated";
    // }

    console.log(vstatus,"status");
    // Ensure bookingId and required payment details are provided
    if (
      !bookingId ||
      !transactionStatus ||
      totalPrice === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Booking ID, transaction details, and total price are required.",
      });
    }
    // // Check if transactionId is an empty string
    // if (transactionId === "") {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Transaction ID cannot be an empty string.",
    //   });
    // }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Calculate expiry date (5 minutes after logModifiedDate)
    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });

    // Fetch the booking details before updating

    const booking = await bookingModel.findOne({_id:new ObjectId(bookingId)});
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    console.log("booking:-----------------", booking);

    // Fetch coupon details if couponId is provided
    let coupon = null;
    if (couponId) {
      coupon = await couponModel.findOne(
        { _id: couponId },
        { name: 1, amount: 1, couponCode: 1 }
      );
    }

    // Update the booking with the new payment details
    const payUpdated = await bookingModel.updateOne(
      {_id:bookingId},
      {
        $set: {
          transactionId,
          transactionStatus:"completed",
          theatrePrice,
          totalPrice,
          status:"booking-confirmed",
          //
          advancePayment,
          extraPersonPrice,
          couponId: couponId || null,
          couponAmount: couponAmount,
          extraAddedPersonsForTheatre,
          paymentType,
          cashType,
          remainingAmount,
          subTotal,
          // subTotal: req.body.subTotal,
          // remainingAmount: req.body.remainingAmount,
          couponCode: coupon ? coupon.couponCode : "",

          logModifiedDate: logDate,
          expiryDateTime,
        },
      },
      { new: true }
    );


    console.log({
      transactionId,
      transactionStatus,
      theatrePrice,
      totalPrice,
      vstatus,
      //
      advancePayment,
      extraPersonPrice,
      couponId: couponId || null,
      couponAmount: couponAmount,
      extraAddedPersonsForTheatre,
      paymentType,
      cashType,
      remainingAmount,
      subTotal,
      // subTotal: req.body.subTotal,
      // remainingAmount: req.body.remainingAmount,
      couponCode: coupon ? coupon.couponCode : "",

      logModifiedDate: logDate,
      expiryDateTime,
    });
    if (!payUpdated) {
      return res
        .status(400)
        .json({ success: false, message: "Failed to update booking" });
    }

    // Check if a payment record already exists for the same bookingId
    let paymentRecord = await paymentModel.findOne({ bookingId });

    if (paymentRecord) {
      // Update existing payment record
      paymentRecord.transactionId = transactionId;
      paymentRecord.transactionStatus = transactionStatus;
      paymentRecord.totalPrice = totalPrice;
      paymentRecord.advancePayment = advancePayment;
      paymentRecord.extraPersonPrice = extraPersonPrice;
      paymentRecord.extraPersonPrice = extraPersonPrice;
      paymentRecord.couponId = couponId || null;
      paymentRecord.couponCode = coupon ? coupon.couponCode : "";
      paymentRecord.couponAmount = couponAmount;
      paymentRecord.paymentType = paymentType;
      (paymentRecord.extraAddedPersonsForTheatre = extraAddedPersonsForTheatre),
        (paymentRecord.amount = totalPrice),
        (paymentRecord.logModifiedDate = logDate);
    } else {
      // Create a new payment record
      paymentRecord = new paymentModel({
        bookingId: payUpdated._id,
        transactionId,
        transactionStatus,
        totalPrice,
        advancePayment,
        extraPersonPrice,
        extraAddedPersonsForTheatre,
        paymentType,
        couponId: couponId || null,
        couponCode: coupon ? coupon.couponCode : "",
        //couponCode: booking.couponCode,
        subtotal: booking.subTotal,
        couponAmount: couponAmount,
        amount: totalPrice,
        orderId: booking.orderId,
        userName: booking.userName,
        userEmail: booking.userEmail,
        userPhone: booking.userPhone,
        remainingAmount: booking.remainingAmount,
        // couponCode: booking.couponCode,
        //  couponId: booking.couponId,
        // couponAmount: booking.couponAmount,
        // extraPersonPrice: booking.extraPersonPrice,
        orders: booking.orders,
        logModifiedDate: logDate,
      });
    }

    // Save or update payment record
    const paymentSave = await paymentRecord.save();

    if (!paymentSave) {
      return res
        .status(400)
        .json({ success: false, message: "Failed to save payment details" });
    }

    let paymentData = {
      couponAmount: paymentRecord.couponAmount,
      advancePayment: paymentRecord.advancePayment,
      extraPersonPrice: paymentRecord.extraPersonPrice,
    };

    console.log(booking.products, "invoice ---------------------[products");
    // Generate invoice
    const invoiceNo = `IN${DateTime.now().toMillis()}`;
    const saveInvoice = {
      invoiceNumber: invoiceNo,
      Date: logDate.slice(0, 10),
      booking: {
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
        theatrePrice: theatrePrice,
        occasionPrice: booking.occasionPrice,
        remainingAmount: booking.remainingAmount,
        theatrePriceIncluded: booking.theatrePriceIncluded,
        planName: booking.planName,
        planOfferPrice: booking.planOfferPrice,
        products: booking.products,
        paymentRecord: paymentData,
        //
        extraAddedPersons: booking.extraAddedPersons,
        //
        // extraPersonPrice: booking.extraPersonPrice,
        // advancePayment: booking.advancePayment,
        // couponAmount: booking.couponAmount,
        // extraPersonPrice: paymentRecord.extraPersonPrice || 0,
        // advancePayment: paymentRecord.advancePayment || 0,
        // couponAmount: paymentRecord.couponAmount || 0,

        // extraPersonPrice: paymentData.extraPersonPrice || 0,
        // advancePayment: paymentData.advancePayment || 0,
        // couponAmount: paymentData.couponAmount || 0,
      },
    };

    // Generate PDF invoice
    const invoicePath = await newgenerateInvoice(
      saveInvoice,
      req,
      payUpdated._id
    );
    console.log("Invoice generated:", invoicePath);

    // Send invoice email to the user
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_FROM,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const templatePath = path.join(__dirname, "../../views/invoiceTem.ejs");
    const template = fs.readFileSync(templatePath, "utf-8");

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: booking.userEmail, // You can modify this if needed
      //  to: "shivaprasad.digitalraiz@gmail.com",
      subject: `Your Invoice: ${invoiceNo}`,
      html: ejs.render(template, saveInvoice),
      attachments: [
        {
          filename: `${invoiceNo}.pdf`,
          path: invoicePath,
          contentType: "application/pdf",
        },
      ],
    };

    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.error("Error sending email:", error);
      } else {
        console.log("Email sent successfully:", info.response);
      }
    });

    // Respond with success
    res.status(200).json({
      success: true,
      message: "Payment and invoice updated successfully",
      paymentSave,
      invoicePath,
      orderId: booking.orderId,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};
*/

//this step is used while booking the #combo# i mean after the 2nd step @occasion comes here and goes to payment
// this step is used while booking the #combo# i mean after the 2nd step @occasion comes here and goes to payment
exports.updatebookingforcombo = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });

    // Check if a bookingId is provided to handle updates
    const existingBooking = await bookingModel.findOne({
      _id: req.body.bookingId,
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check if the booking has been cancelled
    if (existingBooking.status === "cancelled") {
      return res.status(406).json({
        success: false,
        message: "Your booking has been cancelled due to expiry.",
      });
    }

    const plan = await planModel.findOne({ _id: req.body.planId });

    const mappedProducts = await Promise.all(
      plan.productIds?.map(async (product) => {
        console.log(product, "product");

        const products = await productModel.findOne({
          _id: new ObjectId(product.value),
        });

        console.log(products, "products");

        // Check if product exists and category is not "cakes" or "cake"
        if (
          products &&
          products.categoryName !== "cakes" &&
          products.categoryName !== "cake"
        ) {
          return {
            _id: products._id.toString(), // Product ID
            name: products.name, // Product name
            type: "other",
            price: "-", // Product price
            quantity: 1, // Product quantity
          };
        }
        return null; // Return null if conditions are not met
      })
    );

    const cakeproduct = await productModel.findOne({ _id: req.body.productId });

    console.log(mappedProducts, "mappedProducts");
    // Filter out null results (if any)
    const validProducts = mappedProducts.filter((product) => product !== null);

    if (cakeproduct) {
      validProducts.push({
        _id: cakeproduct._id.toString(), // Product ID
        name: cakeproduct.name, // Product name
        type: "cake",
        price: cakeproduct.price || "-", // Product price
        quantity: 500, // Default quantity
        cakeType: cakeproduct.cakeType,
      });
    }

    console.log(validProducts);

    const extraAddedPersons =
      existingBooking.noOfPersons > plan.noOfPersons
        ? existingBooking.noOfPersons - plan.noOfPersons
        : 0;

    // Check if plan is found
    if (!plan) {
      return res
        .status(404)
        .json({ success: false, message: "Plan not found" });
    }

    // Calculate GST amounts based on discounted subtotal
    const originalSubtotal = parseFloat(req.body.subTotal || 0);
    const offeredDiscount = parseFloat(req.body.offeredDiscount || 0);
    const offeredDiscountAmount = parseFloat(req.body.offeredDiscountAmount || 0);
    const discountedSubtotal = originalSubtotal; // This is already after discount
    
    // GST calculations
    const showGst = req.body.showGst === true || req.body.showGst === "true";
    const gstPercentage = parseFloat(req.body.gstPercentage || 18);
    const gstAmount = parseFloat(req.body.gstAmount || 0);
    const cgstAmount = parseFloat(req.body.cgstAmount || 0);
    const sgstAmount = parseFloat(req.body.sgstAmount || 0);
    
    // Total price with GST consideration
    const totalPrice = parseFloat(req.body.totalPrice || 0);
    
    // Payment info
    const paymentType = req.body.paymentType || "cash";
    const paymentOption = req.body.paymentOption || "fullpayment";
    const advanceAmount = parseFloat(req.body.advanceAmount || 0);
    const remainingAmount = parseFloat(req.body.remainingAmount || 0);
    
    // Extra person charge
    const extraPersonCharge = parseFloat(req.body.extraPersonCharge || 0);
    const extraPersonCount = parseInt(req.body.extraPersonCount || 0);
    
    // Coupon amount
    const couponAmount = parseFloat(req.body.couponAmount || 0);
    
    // Plan price details
    const planPrice = parseFloat(req.body.planPrice || 0);
    const theatrePriceIncluded = req.body.theatrePriceIncluded || "";
    const theatrePrice = parseFloat(req.body.theatrePrice || 0);

    const updatedBooking = await bookingModel.findByIdAndUpdate(
      { _id: req.body.bookingId },
      {
        $set: {
          // Basic plan info
          planId: req.body.planId,
          planName: plan ? plan.name : "",
          theatrePriceIncluded: plan ? plan.theatrePriceIncluded : "",
          
          // Price details
          planPrice: planPrice,
          originalSubtotal: originalSubtotal,
          discountedSubtotal: discountedSubtotal,
          totalPrice: totalPrice,
          
          // GST fields - with CGST and SGST
          showGst: showGst,
          gstPercentage: gstPercentage,
          gstAmount: gstAmount,
          cgstAmount: cgstAmount,
          sgstAmount: sgstAmount,
          
          // Discount fields
          offeredDiscount: offeredDiscount,
          offeredDiscountAmount: offeredDiscountAmount,
          
          // Extra person charges
          extraAddedPersons: extraAddedPersons,
          extraPersonCount: extraPersonCount,
          extraPersonCharge: extraPersonCharge,
          
          // Payment info
          paymentType: paymentType,
          paymentOption: paymentOption,
          advanceAmount: advanceAmount,
          remainingAmount: remainingAmount,
          
          // Coupon info
          couponAmount: couponAmount,
          
          // Theatre price if not included
          theatrePrice: theatrePrice,
          
          // Cake details
          flavour: req.body.flavour,
          productId: req.body.productId,
          
          // Products
          products: validProducts,
          
          // Log dates
          logModifiedDate: logDate,
          expiryDateTime: expiryDateTime,
        },
      },
      { new: true }
    );
    
    if (updatedBooking) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
        bookingId: updatedBooking._id,
        product: cakeproduct,
        // Return calculated values for verification
        calculationDetails: {
          originalSubtotal: originalSubtotal,
          offeredDiscount: offeredDiscount,
          offeredDiscountAmount: offeredDiscountAmount,
          discountedSubtotal: discountedSubtotal,
          showGst: showGst,
          gstPercentage: gstPercentage,
          gstAmount: gstAmount,
          cgstAmount: cgstAmount,
          sgstAmount: sgstAmount,
          totalPrice: totalPrice,
          paymentOption: paymentOption,
          advanceAmount: advanceAmount,
          remainingAmount: remainingAmount
        }
      });
    } else {
      res.status(400).json({ success: false, message: "Please try again" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
//cron scheduler
cron.schedule("* * * * *", async () => {
  console.log("Running cron job to cancel pending bookings...");
  try {
    const currentDateTime = DateTime.now()
      .setZone("Asia/Kolkata")
      .toISO({ includeOffset: true });
    // Get the date 15 minutes ago in the desired format

    const pendingBookings = await bookingModel.find({
      // status: "pending",
      status: "payment-intiated",
      transactionStatus: "payment-intiated",
      expiryDateTime: {
        $lt: currentDateTime, // Use ISO string for comparison
      }, // 15 minutes ago
    });
    console.log(
      "pendingBookings--------------------------+++",
      pendingBookings
    );
    if (pendingBookings.length > 0) {
      for (const booking of pendingBookings) {
        // Update the booking status to cancelled
        // await bookingModel.findOneAndUpdate(
        //   { _id: booking._id },
        //   { $set: { status: "cancelled" } },
        //   { new: true }
        // );
        await bookingModel.findOneAndUpdate(
          { _id: booking._id },
          {
            $set: {
              status: "cancelled",
              transactionStatus: "cancelled",
            },
          },
          { new: true }
        );
      }
      console.log(`${pendingBookings.length} pending bookings cancelled.`);
    }
  } catch (err) {
    console.error("Error cancelling pending bookings:", err);
  }
  //cancelPendingBookings();
});

/**********************************************************************************************************/

//3 -->update for cakes
// exports.updatebookingcakes = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const bookingdata = await bookingModel.findOne({ _id: req.body.bookingId });

//     const processedProducts = bookingdata.products?.filter(
//       (product) => product.type !== "cake"
//     );
//     processedProducts = [...processedProducts, ...req.body.products];
//     const upbookigCakes = await bookingModel.findByIdAndUpdate(
//       // { _id: req.body.bookingId },
//       {
//         $set: {
//           products: processedProducts,
//           totalPrice: req.body.totalPrice,
//           logModifiedDate: logDate,
//         },
//       },
//       { new: true }
//     );
//     if (upbookigCakes) {
//       res.status(200).json({
//         success: true,
//         message: "Updated successfully",
//         bookingId: upbookigCakes._id,
//       });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

/************************************************************************************************************
 *
 *
 * Phone Pay  Payment Gate way Api
 *
 *
 *
 */

// exports.updatebookingforPayment = async function (req, res) {
//   try {
//     console.log(req.body);
//     const {
//       bookingId,
//       transactionId,
//       totalPrice,
//       advancePayment,
//       extraPersonPrice,
//       couponCode,
//       couponAmount,
//       extraAddedPersonsForTheatre,
//       paymentType,
//       cashType,
//       remainingAmount,
//       theatrePrice,
//       subTotal,
//       create_type,
//       planOfferPrice,
//     } = req.body;

//     console.log("Custom Advance Payment received:", advancePayment);
//     console.log(cashType, "cashType");

//     if (!bookingId || totalPrice === undefined) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Booking ID, transaction details, and total price are required.",
//       });
//     }

//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const expiryDateTime = istDateTime
//       .plus({ minutes: 5 })
//       .toISO({ includeOffset: true });

//     const referralCode = generateReferralCode();

//     const booking = await bookingModel.findOne({
//       _id: new ObjectId(bookingId),
//     });
//     if (!booking) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Booking not found" });
//     }

//     const cbookings = await bookingModel.countDocuments({
//       $and: [
//         { date: booking.date },
//         { time: booking.time },
//         { theatreId: booking.theatreId },
//         {
//           transactionStatus: { $in: ["payment-intiated", "completed"] },
//         },
//         { _id: { $ne: bookingId } },
//       ],
//     });

//     console.log(cbookings, "bookings");

//     if (cbookings > 0) {
//       return res.status(400).json({
//         success: true,
//         message: "Slot Already Booked. Please choose another slot.",
//       });
//     }

//     console.log("========================================");
//     console.log("💰 POINTS CALCULATION START");
//     console.log("========================================");
    
//     console.log("📊 Booking Details for Points Calculation:");
//     console.log("  - Booking ID:", booking._id);
//     console.log("  - Total Price:", totalPrice);
//     console.log("  - User Email:", booking.userEmail);
//     console.log("  - User Phone:", booking.userPhone);
//     console.log("  - User Name:", booking.userName);

//     // ✅ SIMPLE: Points calculation
//     let redeemablePoints = 0;
    
//     try {
//       // Fetch all redeem amounts
//       const redeemAmounts = await RedeemAmount.find({ status: "active" });
//       console.log("📋 Active Redeem Amounts found:", redeemAmounts.length);
      
//       if (redeemAmounts && redeemAmounts.length > 0) {
//         // Display all redeem brackets
//         console.log("📈 Available Redeem Brackets:");
//         redeemAmounts.forEach((redeem, index) => {
//           console.log(`  ${index + 1}. Amount >= ₹${redeem.amount} → ${redeem.redeemablePoints} points`);
//         });
        
//         // Sort by amount descending to find highest applicable bracket
//         const sortedRedeems = [...redeemAmounts].sort((a, b) => b.amount - a.amount);
        
//         console.log("🔍 Checking brackets for totalPrice:", totalPrice);
        
//         for (const redeem of sortedRedeems) {
//           console.log(`  - Checking: ₹${totalPrice} >= ₹${redeem.amount}? ${totalPrice >= redeem.amount ? 'YES ✓' : 'NO ✗'}`);
//           if (totalPrice >= redeem.amount) {
//             redeemablePoints = redeem.redeemablePoints;
//             console.log(`✅ MATCH FOUND! Points to add: ${redeemablePoints} for bracket: ₹${redeem.amount}+`);
//             break;
//           }
//         }
        
//         if (redeemablePoints === 0) {
//           console.log("ℹ️ No matching bracket found. Total price may be below all brackets.");
//         }
//       } else {
//         console.log("⚠️ No active redeem amounts found in database");
//       }
//     } catch (error) {
//       console.error("❌ Error calculating points:", error);
//     }
    
//     console.log("🎯 Final Points Calculated:", redeemablePoints);
//     console.log("========================================");
//     console.log("💰 POINTS CALCULATION END");
//     console.log("========================================");

//     let coupon = null;
//     if (couponCode) {
//       coupon = await couponModel.findOne(
//         { couponCode: couponCode },
//         { name: 1, amount: 1, couponCode: 1, _id: 1 }
//       );
//     }

//     // ✅ SIMPLE: Add redeemablePoints to booking
//     const payUpdated = await bookingModel.updateOne(
//       { _id: bookingId },
//       {
//         $set: {
//           transactionId,
//           transactionStatus:
//             cashType == "cash" ? "completed" : "payment-intiated",
//           theatrePrice,
//           totalPrice,
//           status: cashType == "cash" ? "booking-confirmed" : "payment-intiated",
//           advancePayment,
//           extraPersonPrice,
//           couponId: coupon ? coupon._id : null,
//           couponAmount: couponAmount,
//           extraAddedPersonsForTheatre,
//           paymentType,
//           cashType,
//           remainingAmount,
//           subTotal,
//           create_type,
//           couponCode: coupon ? coupon.couponCode : "",
//           planOfferPrice,
//           logModifiedDate: logDate,
//           expiryDateTime,
//           // ✅ SIMPLE: Just one field added
//           redeemablePoints: redeemablePoints,
//         },
//         $push: {
//           referralCode: referralCode
//         }
//       },
//       { new: true }
//     );

//     if (!payUpdated) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Failed to update booking" });
//     } else {
//       let tx_uuid = uniqid();
//       let invoicePath = null;

//       // Create payment record
//       paymentRecord = new paymentModel({
//         bookingId: booking._id,
//         transactionId: tx_uuid,
//         transactionStatus:
//           cashType == "cash" ? "completed" : "payment-intiated",
//         totalPrice,
//         advancePayment,
//         extraPersonPrice,
//         extraAddedPersonsForTheatre,
//         paymentType,
//         couponId: coupon ? coupon._id : null,
//         couponCode: coupon ? coupon.couponCode : "",
//         subtotal: booking.subTotal,
//         couponAmount: couponAmount,
//         amount: totalPrice,
//         orderId: booking.orderId,
//         userName: booking.userName,
//         userEmail: booking.userEmail,
//         userPhone: booking.userPhone,
//         remainingAmount: booking.remainingAmount,
//         orders: booking.orders,
//         logModifiedDate: logDate,
//         // ✅ SIMPLE: Add points to payment record too
//         redeemablePoints: redeemablePoints,
//       });

//       const paymentSave = await paymentRecord.save();

//       console.log("========================================");
//       console.log("👤 USER WALLET UPDATE START");
//       console.log("========================================");
      
//       // ✅ SIMPLE: Update user's wallet (FIXED - referralCode is string, not array)
//       if (redeemablePoints > 0 && (booking.userEmail || booking.userPhone)) {
//         try {
//           console.log("🔍 Searching for user to add points...");
//           console.log("  Search criteria:");
//           console.log("    - Email:", booking.userEmail);
//           console.log("    - Phone:", booking.userPhone);
//           console.log("    - Points to add:", redeemablePoints);
          
//           // Find user by email OR phone
//           const user = await userModel.findOne({
//             $or: [
//               { email: booking.userEmail },
//               { phone: booking.userPhone }
//             ]
//           });
          
//           if (user) {
//             console.log("✅ User FOUND in database!");
//             console.log("  User Details:");
//             console.log("    - ID:", user._id);
//             console.log("    - Name:", user.name);
//             console.log("    - Email:", user.email);
//             console.log("    - Phone:", user.phone);
//             console.log("    - Current walletPoints:", user.walletPoints || 0);
//             console.log("    - Points to add:", redeemablePoints);
            
//             const currentPoints = user.walletPoints || 0;
//             const newPoints = currentPoints + redeemablePoints;
//             console.log("    - New total will be:", newPoints);
            
//             // ✅ FIXED: Only update walletPoints, not referralCode (since it's string)
//             const updateResult = await userModel.updateOne(
//               { _id: user._id },
//               {
//                 $inc: { walletPoints: redeemablePoints }
//                 // Don't update referralCode here - it's a string field
//               }
//             );
            
//             console.log("✅ Wallet update result:", updateResult);
//             console.log("    - Modified count:", updateResult.modifiedCount);
//             console.log("    - Matched count:", updateResult.matchedCount);
            
//             // Verify update
//             const updatedUser = await userModel.findById(user._id);
//             console.log("✅ Verification - Updated wallet points:", updatedUser.walletPoints);
            
//             console.log("🎉 SUCCESS: Points added to user wallet!");
            
//           } else {
//             console.log("❌ User NOT FOUND in database!");
//             console.log("⚠️  Points NOT added because user not found!");
//           }
          
//         } catch (error) {
//           console.error("❌ Error updating user wallet:", error);
//           console.error("Error message:", error.message);
          
//           // ✅ SIMPLE FALLBACK: Try without any complex operations
//           try {
//             const user = await userModel.findOne({
//               $or: [
//                 { email: booking.userEmail },
//                 { phone: booking.userPhone }
//               ]
//             });
            
//             if (user) {
//               // Just update walletPoints using $set
//               await userModel.updateOne(
//                 { _id: user._id },
//                 { 
//                   $set: { 
//                     walletPoints: (user.walletPoints || 0) + redeemablePoints 
//                   } 
//                 }
//               );
//               console.log("✅ Points added using $set fallback method");
//             }
//           } catch (fallbackError) {
//             console.error("❌ Fallback also failed:", fallbackError.message);
//           }
//         }
//       } else {
//         console.log("ℹ️ Skipping wallet update because:");
//         console.log("   - redeemablePoints:", redeemablePoints);
//         console.log("   - booking.userEmail:", booking.userEmail);
//         console.log("   - booking.userPhone:", booking.userPhone);
//       }
      
//       console.log("========================================");
//       console.log("👤 USER WALLET UPDATE END");
//       console.log("========================================");

//       // ✅ FIXED: Add referral code to user (using $set since referralCode is string)
//       if (booking.userEmail || booking.userPhone) {
//         try {
//           await userModel.updateOne(
//             {
//               $or: [
//                 { email: booking.userEmail },
//                 { phone: booking.userPhone }
//               ]
//             },
//             {
//               $set: {
//                 referralCode: referralCode  // Use $set for string field
//               }
//             }
//           );
//           console.log("✅ Referral code updated successfully");
//         } catch (referralError) {
//           console.error("❌ Error updating referral code:", referralError.message);
//         }
//       }

//       if (cashType == "online") {
//         // Online payment code (same as before)
//         var charges = await chargesModel.findOne({});
//         var defaultAmount =
//           booking.type == "normal"
//             ? charges.advancePayment
//             : charges.comboAdvancePayment;

//         let paymentAmount = defaultAmount;
//         if (advancePayment && advancePayment > 0) {
//           paymentAmount = advancePayment;
//           console.log("Using custom advance payment:", paymentAmount);
//         } else {
//           console.log("Using default advance payment:", paymentAmount);
//         }

//         if (paymentAmount <= 0) {
//           return res.status(400).json({
//             success: false,
//             message: "Payment amount must be greater than 0",
//           });
//         }

//         if (paymentAmount > totalPrice) {
//           return res.status(400).json({
//             success: false,
//             message: "Advance payment cannot exceed total amount",
//           });
//         }

//         store.set("uuid", { tx: tx_uuid });

//         let normalPayLoad = {
//           merchantId: "M1EC7FMR066P",
//           merchantTransactionId: tx_uuid,
//           merchantUserId: booking._id,
//           amount: booking.userPhone === "8500241093" ? 1 * 100 : paymentAmount * 100,
//           redirectUrl:
//             "https://api.carnivalcastle.com/v1/carnivalApi/web/checkstatusApi",
//           redirectMode: "POST",
//           callbackUrl: "https://carnivalcastle.com/payment-processing",
//           mobileNumber: booking.userPhone,
//           paymentInstrument: {
//             type: "PAY_PAGE",
//           },
//         };

//         console.log("Payment Details:");
//         console.log("Custom Advance Payment:", advancePayment);
//         console.log("Default Amount:", defaultAmount);
//         console.log("Final Payment Amount:", paymentAmount);
//         console.log("PhonePe Amount (in paise):", normalPayLoad.amount);
//         console.log("normalPayLoad:", normalPayLoad);

//         let saltKey = "b3440f59-a2db-4daf-af7e-b1de9596ac75";
//         let saltIndex = 1;

//         let bufferObj = Buffer.from(JSON.stringify(normalPayLoad), "utf8");
//         let base64String = bufferObj.toString("base64");

//         let string = base64String + "/pg/v1/pay" + saltKey;
//         let sha256_val = sha256(string);
//         let checksum = sha256_val + "###" + saltIndex;

//         console.log(checksum);

//         try {
//           const response = await axios.post(
//             "https://api.phonepe.com/apis/hermes/pg/v1/pay",
//             { request: base64String },
//             {
//               headers: {
//                 "Content-Type": "application/json",
//                 "X-VERIFY": checksum,
//                 accept: "application/json",
//               },
//             }
//           );

//           await bookingModel.updateOne(
//             { _id: new ObjectId(bookingId) },
//             { $set: { transactionId: tx_uuid } }
//           );

//           return res.status(200).json({
//             success: true,
//             message: "Payment initiated successfully",
//             data: response.data,
//             redeemablePoints: redeemablePoints // ✅ Return points info
//           });
//         } catch (error) {
//           return res.status(500).json({
//             success: false,
//             message: "Payment initiation failed.",
//             error: error.message,
//             redeemablePoints: redeemablePoints // ✅ Return points info even on error
//           });
//         }
//       } else {
//         // Cash payment (same as before)
//         const invoiceNo = `IN${DateTime.now().toMillis()}`;

//         const ts = await bookingModel.updateOne(
//           { _id: new ObjectId(booking._id) },
//           {
//             $set: {
//               status: "booking-confirmed",
//               transactionStatus: "completed",
//               paymentTransactionId: "",
//               logModifiedDate: logDate,
//               invoice: "uploads/invoices/" + invoiceNo + ".pdf",
//             },
//           },
//           { new: true }
//         );
        
//         const bookingdata = await bookingModel.findOne({
//           _id: new ObjectId(booking._id),
//         });

//         let paymentRecord = await paymentModel.findOne({
//           bookingId: booking._id,
//         });

//         let paymentData = {
//           couponAmount: paymentRecord.couponAmount,
//           advancePayment: paymentRecord.advancePayment,
//           extraPersonPrice: paymentRecord.extraPersonPrice,
//           redeemablePoints: paymentRecord.redeemablePoints, // ✅ Added points
//         };

//         console.log(booking.products, "invoice ---------------------[products]");

//         const saveInvoice = {
//           invoiceNumber: invoiceNo,
//           Date: logDate.slice(0, 10),
//           booking: {
//             date: bookingdata.date,
//             time: bookingdata.time,
//             orderId: bookingdata.orderId,
//             occasionName: bookingdata.occasionName,
//             theatreName: bookingdata.theatreName,
//             totalPrice: bookingdata.totalPrice,
//             userName: bookingdata.userName,
//             userEmail: bookingdata.userEmail,
//             type: bookingdata.type,
//             userPhone: bookingdata.userPhone,
//             subTotal: bookingdata.subTotal,
//             extraPersonPrice: bookingdata.extraPersonPrice,
//             advancePayment: bookingdata.advancePayment,
//             theatrePrice: bookingdata.theatrePrice,
//             occasionPrice: bookingdata.occasionPrice,
//             remainingAmount: bookingdata.remainingAmount,
//             theatrePriceIncluded: bookingdata.theatrePriceIncluded,
//             planName: bookingdata.planName,
//             planOfferPrice: bookingdata.planOfferPrice,
//             products: bookingdata.products,
//             paymentRecord: paymentData,
//             extraAddedPersons: bookingdata.extraAddedPersons,
//             couponAmount: bookingdata.couponAmount,
//             noOfPersons: bookingdata.noOfPersons,
//             personName: bookingdata.personName,
//             referralCode: referralCode,
//             redeemablePoints: bookingdata.redeemablePoints, // ✅ Added points
//           },
//         };

//         const invoicePath = await newgenerateInvoice(saveInvoice, booking._id);

//         if (!invoicePath) {
//           return res.status(500).json({
//             success: false,
//             message: "Failed to generate invoice.",
//             redeemablePoints: redeemablePoints // ✅ Return points info
//           });
//         }

//         console.log("Invoice generated:", invoicePath);

//         // Email (same as before)
//         const transporter = nodemailer.createTransport({
//           service: "gmail",
//           auth: {
//             user: process.env.EMAIL_FROM,
//             pass: process.env.EMAIL_PASSWORD,
//           },
//         });

//         const mailOptions = {
//           from: process.env.EMAIL_FROM,
//           to: booking.userEmail,
//           subject: `Your Booking at Carnival Castle is Confirmed!`,
//           html: `
//     <div style="font-family: Arial, sans-serif; line-height: 1.6">
//       <h2 style="color: #D63384;">🎉 Thank You for Booking with Carnival Castle!</h2>
//       <p>Hi <strong>${booking.userName}</strong>,</p>
//       <p>Your booking has been successfully confirmed. Below are your booking details:</p>

//       <ul style="list-style: none; padding-left: 0;">
//         <li><strong>Order ID:</strong> ${booking.orderId}</li>
//         <li><strong>Date:</strong> ${booking.date}</li>
//         <li><strong>Time:</strong> ${booking.time}</li>
//         <li><strong>Theater:</strong> ${booking.theatreName}</li>
//         <li><strong>Occasion:</strong> ${booking.occasionName}</li>
//         <li><strong>No. of Persons:</strong> ${booking.noOfPersons}</li>
//         <li><strong>Advance Paid:</strong> ₹${booking.advancePayment}</li>
//         <li><strong>Total Amount:</strong> ₹${booking.totalPrice}</li>
//         <li><strong>Payment Mode:</strong> ${booking.paymentType} (${booking.cashType})</li>
//         <li><strong>Your Referral Code:</strong> ${referralCode}</li>
//         ${redeemablePoints > 0 ? `
//         <li><strong>🎁 Reward Points Earned:</strong> ${redeemablePoints} points</li>
//         ` : ''}
//       </ul>

//       ${redeemablePoints > 0 ? `
//       <p><strong>Note:</strong> ${redeemablePoints} reward points have been added to your account wallet.</p>
//       ` : ''}

//       <p>We look forward to hosting you! For any questions, reply to this email or call us directly.</p>

//       <p>Best regards,<br/>The Carnival Castle Team</p>
//     </div>
//   `,
//         };

//         transporter.sendMail(mailOptions, function (error, info) {
//           if (error) {
//             console.error("Error sending simple booking email:", error);
//           } else {
//             console.log("Booking email sent successfully:", info.response);
//           }
//         });

//         return res.status(200).json({
//           success: true,
//           message: "Payment and invoice updated successfully",
//           invoicePath: invoicePath,
//           referralCode: referralCode,
//           redeemablePoints: redeemablePoints // ✅ Return points
//         });
//       }
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ 
//       success: false, 
//       message: "Something went wrong",
//       error: err.message 
//     });
//   }
// };


exports.updatebookingforPayment = async function (req, res) {
  try {
    console.log(req.body);
    const {
      bookingId,
      transactionId,
      totalPrice,
      advancePayment,
      extraPersonPrice,
      couponCode,
      couponAmount,
      extraAddedPersonsForTheatre,
      paymentType,
      cashType,
      remainingAmount,
      theatrePrice,
      subTotal,
      create_type,
      planOfferPrice,
      heardFrom,
      // GST fields
      showGst,
      gstPercentage,
      gstAmount,
      cgstAmount,
      sgstAmount,
      // Discount fields
      offeredDiscount,
      offeredDiscountAmount
    } = req.body;

    console.log("Custom Advance Payment received:", advancePayment);
    console.log("GST Details:", { showGst, gstPercentage, gstAmount, cgstAmount, sgstAmount });
    console.log("Discount Details:", { offeredDiscount, offeredDiscountAmount });
    console.log("Remaining Amount:", remainingAmount);
    console.log(cashType, "cashType");
    console.log("Heard From:", heardFrom);

    if (!bookingId || totalPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: "Booking ID, transaction details, and total price are required.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const expiryDateTime = istDateTime.plus({ minutes: 5 }).toISO({ includeOffset: true });
    const referralCode = generateReferralCode();

    const booking = await bookingModel.findOne({
      _id: new ObjectId(bookingId),
    });
    
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

   const cbookings = await bookingModel.countDocuments({
  $and: [
    { date: booking.date },
    { time: booking.time },
    { theatreId: booking.theatreId },
    { 
      transactionStatus: { 
        $in: [
          "payment-initiated",  // ✅ spelling sahi karo
          "booking-confirmed"   // ✅ ye add karo
          // ❌ "completed" hata do
        ] 
      } 
    },
    { _id: { $ne: bookingId } },
  ],
});

    console.log(cbookings, "bookings");

    if (cbookings > 0) {
      return res.status(400).json({
        success: false,
        message: "Slot Already Booked. Please choose another slot.",
      });
    }

    // Points calculation
    let redeemablePoints = 0;
    try {
      const redeemAmounts = await RedeemAmount.find({ status: "active" });
      if (redeemAmounts && redeemAmounts.length > 0) {
        const sortedRedeems = [...redeemAmounts].sort((a, b) => b.amount - a.amount);
        for (const redeem of sortedRedeems) {
          if (totalPrice >= redeem.amount) {
            redeemablePoints = redeem.redeemablePoints;
            break;
          }
        }
      }
    } catch (error) {
      console.error("Error calculating points:", error);
    }

    let coupon = null;
    if (couponCode) {
      coupon = await couponModel.findOne(
        { couponCode: couponCode },
        { name: 1, amount: 1, couponCode: 1, _id: 1 }
      );
    }

    const actualAdvancePayment = advancePayment && advancePayment > 0 ? advancePayment : 0;
    const actualRemainingAmount = remainingAmount || (totalPrice - actualAdvancePayment);

    // Update booking with all fields
    const payUpdated = await bookingModel.updateOne(
      { _id: bookingId },
      {
        $set: {
          transactionId,
          transactionStatus: cashType == "cash" ? "completed" : "payment-intiated",
          theatrePrice,
          totalPrice,
          status: cashType == "cash" ? "booking-confirmed" : "payment-intiated",
          advancePayment: actualAdvancePayment,
          extraPersonPrice,
          couponId: coupon ? coupon._id : null,
          couponAmount: couponAmount || 0,
          extraAddedPersonsForTheatre,
          paymentType,
          cashType,
          remainingAmount: actualRemainingAmount,
          subTotal,
          create_type,
          couponCode: coupon ? coupon.couponCode : "",
          planOfferPrice,
          logModifiedDate: logDate,
          expiryDateTime,
          redeemablePoints: redeemablePoints,
          heardFrom: heardFrom || booking.heardFrom,
          
          // GST fields
          showGst: showGst !== undefined ? showGst : true,
          gstPercentage: gstPercentage || 18,
          gstAmount: gstAmount || 0,
          cgstAmount: cgstAmount || 0,
          sgstAmount: sgstAmount || 0,
          
          // Discount fields
          offeredDiscount: offeredDiscount || 0,
          offeredDiscountAmount: offeredDiscountAmount || 0
        },
        $push: {
          referralCode: referralCode
        }
      },
      { new: true }
    );

    if (!payUpdated) {
      return res.status(400).json({ success: false, message: "Failed to update booking" });
    } else {
      let tx_uuid = uniqid();
      let invoicePath = null;

      // Create payment record with all fields
      const paymentRecord = new paymentModel({
        bookingId: booking._id,
        transactionId: tx_uuid,
        transactionStatus: cashType == "cash" ? "completed" : "payment-intiated",
        totalPrice,
        advancePayment: actualAdvancePayment,
        extraPersonPrice,
        extraAddedPersonsForTheatre,
        paymentType,
        couponId: coupon ? coupon._id : null,
        couponCode: coupon ? coupon.couponCode : "",
        subtotal: subTotal,
        couponAmount: couponAmount || 0,
        amount: totalPrice,
        orderId: booking.orderId,
        userName: booking.userName,
        userEmail: booking.userEmail,
        userPhone: booking.userPhone,
        remainingAmount: actualRemainingAmount,
        orders: booking.orders,
        logModifiedDate: logDate,
        redeemablePoints: redeemablePoints,
        
        // GST fields
        showGst: showGst !== undefined ? showGst : true,
        gstPercentage: gstPercentage || 18,
        gstAmount: gstAmount || 0,
        cgstAmount: cgstAmount || 0,
        sgstAmount: sgstAmount || 0,
        
        // Discount fields
        offeredDiscount: offeredDiscount || 0,
        offeredDiscountAmount: offeredDiscountAmount || 0
      });

      await paymentRecord.save();

      // User wallet update
      if (redeemablePoints > 0 && (booking.userEmail || booking.userPhone)) {
        try {
          const user = await userModel.findOne({
            $or: [
              { email: booking.userEmail },
              { phone: booking.userPhone }
            ]
          });
          
          if (user) {
            await userModel.updateOne(
              { _id: user._id },
              { $inc: { walletPoints: redeemablePoints } }
            );
            console.log(`✅ Added ${redeemablePoints} points to user wallet`);
          }
        } catch (error) {
          console.error("Error updating user wallet:", error);
        }
      }

      // Referral code update
      if (booking.userEmail || booking.userPhone) {
        try {
          await userModel.updateOne(
            {
              $or: [
                { email: booking.userEmail },
                { phone: booking.userPhone }
              ]
            },
            { $set: { referralCode: referralCode } }
          );
        } catch (referralError) {
          console.error("Error updating referral code:", referralError.message);
        }
      }

      // Handle online payment
      if (cashType == "online") {
        const charges = await chargesModel.findOne({});
        const defaultAmount = booking.type == "normal"
          ? charges.advancePayment
          : charges.comboAdvancePayment;

        let paymentAmount = defaultAmount;
        if (advancePayment && advancePayment > 0) {
          paymentAmount = advancePayment;
        }

        if (paymentAmount <= 0) {
          return res.status(400).json({
            success: false,
            message: "Payment amount must be greater than 0",
          });
        }

        if (paymentAmount > totalPrice) {
          return res.status(400).json({
            success: false,
            message: "Advance payment cannot exceed total amount",
          });
        }

        store.set("uuid", { tx: tx_uuid });

        let paymentInstrument = { type: "PAY_PAGE" };

        if (req.body.paymentMethod === "upi") {
          paymentInstrument = {
            type: "UPI",
            upiDetails: {
              vpa: "carnivalcastle@okhdfcbank",
              name: "Carnival Castle"
            }
          };
        } else if (req.body.paymentMethod === "qr") {
          paymentInstrument = {
            type: "UPI_QR",
            qrDetails: {
              vpa: "carnivalcastle@okhdfcbank",
              name: "Carnival Castle",
              amount: paymentAmount
            }
          };
        }

        let normalPayLoad = {
          merchantId: "M1EC7FMR066P",
          merchantTransactionId: tx_uuid,
          merchantUserId: booking._id.toString(),
          amount: booking.userPhone === "8500241093" ? 1 * 100 : paymentAmount * 100,
          redirectUrl: "https://api.carnivalcastle.com/v1/carnivalApi/web/checkstatusApi",
          redirectMode: "POST",
          callbackUrl: "https://carnivalcastle.com/payment-processing",
          mobileNumber: booking.userPhone,
          paymentInstrument: paymentInstrument
        };

        let saltKey = "b3440f59-a2db-4daf-af7e-b1de9596ac75";
        let saltIndex = 1;

        let bufferObj = Buffer.from(JSON.stringify(normalPayLoad), "utf8");
        let base64String = bufferObj.toString("base64");

        let string = base64String + "/pg/v1/pay" + saltKey;
        let sha256_val = sha256(string);
        let checksum = sha256_val + "###" + saltIndex;

        try {
          const response = await axios.post(
            "https://api.phonepe.com/apis/hermes/pg/v1/pay",
            { request: base64String },
            {
              headers: {
                "Content-Type": "application/json",
                "X-VERIFY": checksum,
                accept: "application/json",
              },
            }
          );

          await bookingModel.updateOne(
            { _id: new ObjectId(bookingId) },
            { $set: { transactionId: tx_uuid } }
          );

          return res.status(200).json({
            success: true,
            message: "Payment initiated successfully",
            data: response.data.data,
            redeemablePoints: redeemablePoints,
            transactionId: tx_uuid,
            advancePayment: actualAdvancePayment,
            remainingAmount: actualRemainingAmount
          });

        } catch (error) {
          console.error("PhonePe API Error:", error.response?.data || error.message);
          return res.status(500).json({
            success: false,
            message: "Payment initiation failed. Please try again.",
            error: error.response?.data || error.message,
            redeemablePoints: redeemablePoints
          });
        }
      } else {
        // Cash payment - generate invoice
        const invoiceNo = `IN${DateTime.now().toMillis()}`;

        await bookingModel.updateOne(
          { _id: new ObjectId(booking._id) },
          {
            $set: {
              status: "booking-confirmed",
              transactionStatus: "completed",
              paymentTransactionId: "",
              logModifiedDate: logDate,
              invoice: "uploads/invoices/" + invoiceNo + ".pdf",
            },
          }
        );
        
        const bookingdata = await bookingModel.findOne({
          _id: new ObjectId(booking._id),
        });

        const paymentRecordData = await paymentModel.findOne({
          bookingId: booking._id,
        });

        const paymentData = {
          couponAmount: paymentRecordData?.couponAmount || 0,
          advancePayment: paymentRecordData?.advancePayment || 0,
          extraPersonPrice: paymentRecordData?.extraPersonPrice || 0,
          redeemablePoints: paymentRecordData?.redeemablePoints || 0,
          // GST fields
          showGst: paymentRecordData?.showGst || true,
          gstPercentage: paymentRecordData?.gstPercentage || 18,
          gstAmount: paymentRecordData?.gstAmount || 0,
          cgstAmount: paymentRecordData?.cgstAmount || 0,
          sgstAmount: paymentRecordData?.sgstAmount || 0,
          // Discount fields
          offeredDiscount: paymentRecordData?.offeredDiscount || 0,
          offeredDiscountAmount: paymentRecordData?.offeredDiscountAmount || 0
        };

        const saveInvoice = {
          invoiceNumber: invoiceNo,
          Date: logDate.slice(0, 10),
          booking: {
            ...bookingdata.toObject(),
            paymentRecord: paymentData,
            referralCode: referralCode,
            redeemablePoints: bookingdata.redeemablePoints || 0
          },
        };

        const invoicePath = await generateInvoice(saveInvoice, booking._id);

        // FIXED EMAIL TEMPLATE - with all details
        const advancePaidAmount = bookingdata.advancePayment || 0;
        const remainingAmt = bookingdata.remainingAmount || (bookingdata.totalPrice - advancePaidAmount);
        const paymentModeText = bookingdata.cashType === "cash" ? "Cash" : "Online";
        
        // Format date properly
        const bookingDate = bookingdata.date ? new Date(bookingdata.date).toLocaleDateString('en-IN') : 'Not specified';

        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.EMAIL_FROM,
            pass: process.env.EMAIL_PASSWORD,
          },
        });

        const mailOptions = {
          from: process.env.EMAIL_FROM,
          to: booking.userEmail,
          subject: `Your Booking at Carnival Castle is Confirmed!`,
          html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #D63384;">🎉 Thank You for Booking with Carnival Castle!</h2>
              <p>Hi <strong>${booking.userName}</strong>,</p>
              <p>Your booking has been successfully confirmed. Below are your booking details:</p>

              <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Order ID:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${booking.orderId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Date:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${bookingDate}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Time:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${booking.time}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Theater:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${booking.theatreName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Occasion:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${booking.occasionName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>No. of Persons:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${booking.noOfPersons}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Subtotal:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">₹${booking.subTotal}</td>
                </tr>
                ${bookingdata.offeredDiscount > 0 ? `
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Discount Applied:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">- ₹${bookingdata.offeredDiscount}</td>
                </tr>
                ` : ''}
                ${showGst ? `
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>CGST (9%):</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">₹${cgstAmount || (gstAmount/2).toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>SGST (9%):</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">₹${sgstAmount || (gstAmount/2).toFixed(2)}</td>
                </tr>
                ` : ''}
                <tr style="background-color: #f2f2f2;">
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Total Amount:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>₹${bookingdata.totalPrice}</strong></td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Advance Paid:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">₹${advancePaidAmount}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Remaining Amount:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">₹${remainingAmt.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Payment Mode:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${paymentModeText}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>Your Referral Code:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${referralCode}</td>
                </tr>
                ${redeemablePoints > 0 ? `
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd;"><strong>🎁 Reward Points Earned:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${redeemablePoints} points</td>
                </tr>
                ` : ''}
              </table>

              ${redeemablePoints > 0 ? `
              <p style="background-color: #e8f5e9; padding: 10px; border-radius: 5px;">
                <strong>Note:</strong> ${redeemablePoints} reward points have been added to your account wallet.
              </p>
              ` : ''}

              <p>We look forward to hosting you! For any questions, reply to this email or call us directly.</p>

              <p>Best regards,<br/>The Carnival Castle Team</p>
            </div>
          `,
        };

        transporter.sendMail(mailOptions, function (error, info) {
          if (error) {
            console.error("Error sending email:", error);
          } else {
            console.log("Email sent successfully:", info.response);
          }
        });

        return res.status(200).json({
          success: true,
          message: "Payment and invoice updated successfully",
          invoicePath: invoicePath,
          referralCode: referralCode,
          redeemablePoints: redeemablePoints,
          advancePayment: advancePaidAmount,
          remainingAmount: remainingAmt
        });
      }
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ 
      success: false, 
      message: "Something went wrong",
      error: err.message 
    });
  }
};
function generateReferralCode(userName, orderId) {
  // Get first name (first word from userName)
  const firstName = userName ? userName.split(' ')[0].toUpperCase() : 'USER';
  
  // Get last 4 digits from orderId
  let orderSuffix = '';
  if (orderId) {
    // Remove prefix (CRNVL or BING) and take last 4 digits
    orderSuffix = orderId.replace(/^(CRNVL|BING)/, '').slice(-4);
  } else {
    // If no orderId, generate random 4 digits
    orderSuffix = Math.floor(1000 + Math.random() * 9000).toString();
  }
  
  // Combine first name and order suffix with underscore
  const referralCode = `${firstName}_${orderSuffix}`;
  
  return referralCode;
}
// const razorpay = new Razorpay({
//   key_id: 'rzp_test_7wGQ4sAWMLiYO9', // Use your actual Razorpay key_id
//   key_secret: 'irLBL07c5avyHQTConfsz8G2', // Use your actual Razorpay key_secret
// });


//live keys
const razorpay = new Razorpay({
      key_id: 'rzp_live_Y6B4q92i8zx52Q', // Use your actual Razorpay key_id
     key_secret: 's0AVp8JkYfwTtPrJPELrV5sB', // Use your actual Razorpay key_secret
  });

// ✅ 1. Create Razorpay Order (Initial Payment)
// exports.updatebookingforPaymentRazorPay = async function (req, res) {
//   try {
//     const {
//       bookingId,
//       totalPrice,
//       advancePayment,
//       extraPersonPrice,
//       couponCode, // Changed from couponId to couponCode
//       couponAmount,
//       extraAddedPersonsForTheatre,
//       cashType,
//       remainingAmount,
//       theatrePrice,
//       subTotal,
//       create_type,
//       planOfferPrice,
//     } = req.body;

//     console.log("🟡 ========== START updatebookingforPaymentRazorPay ==========");
//     console.log("📦 Received request body:", JSON.stringify(req.body, null, 2));
//     console.log("🎫 couponCode received:", couponCode);
//     console.log("💰 couponAmount received:", couponAmount);

//     // Validate request
//     if (!bookingId || totalPrice === undefined) {
//       console.log("❌ Validation failed: bookingId or totalPrice missing");
//       return res.status(400).json({
//         success: false,
//         message: "Booking ID and total price are required.",
//       });
//     }

//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });
//     const expiryDateTime = istDateTime.plus({ minutes: 30 }).toISO({ includeOffset: true });

//     // Fetch booking
//     console.log("🔍 Fetching booking with ID:", bookingId);
//     const booking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
//     if (!booking) {
//       console.log("❌ Booking not found for ID:", bookingId);
//       return res.status(404).json({ success: false, message: "Booking not found" });
//     }
//     console.log("✅ Booking found:", booking._id);

//     // Slot availability check
//    const cbookings = await bookingModel.countDocuments({
//   $and: [
//     { date: booking.date },
//     { time: booking.time },
//     { theatreId: booking.theatreId },
//     { 
//       transactionStatus: { 
//         $in: [
//           "payment-initiated",  // ✅ spelling sahi karo
//           "booking-confirmed"   // ✅ ye add karo
//           // ❌ "completed" hata do
//         ] 
//       } 
//     },
//     { _id: { $ne: bookingId } },
//   ],
// });

//     if (cbookings > 0) {
//       console.log("❌ Slot already booked for same time and theatre");
//       return res.status(400).json({
//         success: false,
//         message: "Slot Already Booked. Please choose another slot.",
//       });
//     }

//     // ✅ SIMPLE: Points calculation for RazorPay
//     let redeemablePoints = 0;
    
//     try {
//       // Fetch all redeem amounts
//       const redeemAmounts = await RedeemAmount.find({ status: "active" });
      
//       if (redeemAmounts && redeemAmounts.length > 0) {
//         // Sort by amount descending to find highest applicable bracket
//         const sortedRedeems = [...redeemAmounts].sort((a, b) => b.amount - a.amount);
        
//         for (const redeem of sortedRedeems) {
//           if (totalPrice >= redeem.amount) {
//             redeemablePoints = redeem.redeemablePoints;
//             console.log(`🎁 Points calculation - Total Price: ₹${totalPrice}, Found bracket: ₹${redeem.amount}, Points added: ${redeemablePoints}`);
//             break;
//           }
//         }
//       }
//     } catch (error) {
//       console.error("❌ Error calculating points:", error);
//     }

//     console.log(`✅ Final points to add: ${redeemablePoints}`);

//     // Coupon check using couponCode instead of couponId
//     let coupon = null;
//     if (couponCode) {
//       console.log("🔍 Searching for coupon with code:", couponCode);
//       coupon = await couponModel.findOne({ couponCode: couponCode }, { name: 1, amount: 1, couponCode: 1, _id: 1 });
//       console.log("🎫 Coupon found in DB:", coupon);
//     } else {
//       console.log("ℹ️ No coupon code provided");
//     }

//     // 🟩 Create Razorpay order (no GST)
//     const amountInPaise = Math.round(advancePayment * 100);
//     const receipt = `receipt_${booking._id.toString().slice(-10)}_${Date.now()}`;
//     console.log("💳 Creating Razorpay order with amount:", amountInPaise, "Receipt:", receipt);

//     const order = await razorpay.orders.create({
//       amount: amountInPaise,
//       currency: "INR",
//       receipt: receipt,
//       payment_capture: 1,
//     });

//     if (!order) {
//       console.log("❌ Razorpay order creation failed");
//       throw new Error("Razorpay order creation failed");
//     }
//     console.log("✅ Razorpay order created:", order.id);

//     // ✅ FIXED: couponCode ek hi baar set karo
//     const updateData = {
//       theatrePrice,
//       totalPrice,
//       status: "payment-initiated",
//       advancePayment,
//       extraPersonPrice,
//       couponId: coupon ? coupon._id : null,
//       couponCode: couponCode || "", // ✅ Ek hi baar set karo
//       couponAmount: couponAmount || 0,
//       extraAddedPersonsForTheatre,
//       cashType,
//       remainingAmount,
//       subTotal,
//       create_type,
//       planOfferPrice,
//       razorpayOrderId: order.id,
//       transactionStatus: "payment-initiated",
//       logModifiedDate: logDate,
//       expiryDateTime,
//       // ✅ SIMPLE: Add redeemable points to booking
//       redeemablePoints: redeemablePoints,
//     };

//     console.log("📝 Update data for booking:", JSON.stringify(updateData, null, 2));
//     console.log("🎫 Final couponCode to be saved:", updateData.couponCode);
//     console.log("💰 Final couponAmount to be saved:", updateData.couponAmount);
//     console.log("🎁 Redeemable points to be saved:", updateData.redeemablePoints);

//     // Update booking with payment initiated status
//     await bookingModel.updateOne(
//       { _id: bookingId },
//       {
//         $set: updateData
//       }
//     );

//     console.log("✅ Booking updated successfully");

//     // ✅ SIMPLE: Update user's wallet with points (only add points, not for payment)
//     if (redeemablePoints > 0 && (booking.userEmail || booking.userPhone)) {
//       try {
//         // Find user
//         const user = await userModel.findOne({
//           $or: [
//             { email: booking.userEmail },
//             { phone: booking.userPhone }
//           ]
//         });
        
//         if (user) {
//           // Update wallet points (only if user found)
//           await userModel.updateOne(
//             { _id: user._id },
//             {
//               $inc: { walletPoints: redeemablePoints }
//             }
//           );
          
//           console.log(`✅ Added ${redeemablePoints} points to user wallet (User ID: ${user._id})`);
//           console.log(`💰 User's new wallet balance: ${(user.walletPoints || 0) + redeemablePoints} points`);
//         } else {
//           console.log(`ℹ️ User not found for email: ${booking.userEmail}, phone: ${booking.userPhone}`);
//         }
//       } catch (error) {
//         console.error("❌ Error updating user wallet:", error);
//         // Continue even if wallet update fails
//       }
//     }

//     // Verify the update
//     const updatedBooking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
//     console.log("🔍 Verification - Updated booking coupon fields:", {
//       couponCode: updatedBooking.couponCode,
//       couponAmount: updatedBooking.couponAmount,
//       couponId: updatedBooking.couponId,
//       redeemablePoints: updatedBooking.redeemablePoints
//     });

//     // Return Razorpay order info for frontend
//     console.log("🟢 ========== END updatebookingforPaymentRazorPay ==========");
//     return res.status(200).json({
//       success: true,
//       message: "Razorpay order created successfully",
//       data: {
//         orderId: order.id,
//         amount: order.amount,
//         currency: order.currency,
//         bookingId: booking._id,
//         keyId: razorpay.key_id,
//         couponCode,
//         // ✅ Return points info to frontend
//         redeemablePoints: redeemablePoints
//       },
//     });

//   } catch (err) {
//     console.error("❌ Error in updateBookingForPaymentRazorPay:", err);
//     console.error("❌ Error stack:", err.stack);
//     return res.status(500).json({
//       success: false,
//       message: "Something went wrong while creating payment order.",
//       error: err.message,
//     });
//   }
// };



// ✅ 1. Create Razorpay Order (Initial Payment)
exports.updatebookingforPaymentRazorPay = async function (req, res) {
  try {
    const {
      bookingId,
      totalPrice,
      advancePayment,
      extraPersonPrice,
      couponCode, // Changed from couponId to couponCode
      couponAmount,
      extraAddedPersonsForTheatre,
      cashType,
      remainingAmount,
      theatrePrice,
      subTotal,
      create_type,
      planOfferPrice,
      // GST fields
      showGst,
      gstPercentage,
      gstAmount,
      cgstAmount,
      sgstAmount,
      // Discount fields
      offeredDiscount,
      offeredDiscountAmount
    } = req.body;

    console.log("🟡 ========== START updatebookingforPaymentRazorPay ==========");
    console.log("📦 Received request body:", JSON.stringify(req.body, null, 2));
    console.log("🎫 couponCode received:", couponCode);
    console.log("💰 couponAmount received:", couponAmount);
    console.log("📊 GST Details:", { showGst, gstPercentage, gstAmount, cgstAmount, sgstAmount });
    console.log("📊 Discount Details:", { offeredDiscount, offeredDiscountAmount });

    // Validate request
    if (!bookingId || totalPrice === undefined) {
      console.log("❌ Validation failed: bookingId or totalPrice missing");
      return res.status(400).json({
        success: false,
        message: "Booking ID and total price are required.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const expiryDateTime = istDateTime.plus({ minutes: 30 }).toISO({ includeOffset: true });

    // Fetch booking
    console.log("🔍 Fetching booking with ID:", bookingId);
    const booking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      console.log("❌ Booking not found for ID:", bookingId);
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    console.log("✅ Booking found:", booking._id);

    // Slot availability check
    const cbookings = await bookingModel.countDocuments({
      $and: [
        { date: booking.date },
        { time: booking.time },
        { theatreId: booking.theatreId },
        { 
          transactionStatus: { 
            $in: [
              "payment-initiated",
              "booking-confirmed"
            ] 
          } 
        },
        { _id: { $ne: bookingId } },
      ],
    });

    if (cbookings > 0) {
      console.log("❌ Slot already booked for same time and theatre");
      return res.status(400).json({
        success: false,
        message: "Slot Already Booked. Please choose another slot.",
      });
    }

    // Points calculation
    let redeemablePoints = 0;
    
    try {
      const redeemAmounts = await RedeemAmount.find({ status: "active" });
      
      if (redeemAmounts && redeemAmounts.length > 0) {
        const sortedRedeems = [...redeemAmounts].sort((a, b) => b.amount - a.amount);
        
        for (const redeem of sortedRedeems) {
          if (totalPrice >= redeem.amount) {
            redeemablePoints = redeem.redeemablePoints;
            console.log(`🎁 Points calculation - Total Price: ₹${totalPrice}, Found bracket: ₹${redeem.amount}, Points added: ${redeemablePoints}`);
            break;
          }
        }
      }
    } catch (error) {
      console.error("❌ Error calculating points:", error);
    }

    console.log(`✅ Final points to add: ${redeemablePoints}`);

    // Coupon check
    let coupon = null;
    if (couponCode) {
      console.log("🔍 Searching for coupon with code:", couponCode);
      coupon = await couponModel.findOne({ couponCode: couponCode }, { name: 1, amount: 1, couponCode: 1, _id: 1 });
      console.log("🎫 Coupon found in DB:", coupon);
    } else {
      console.log("ℹ️ No coupon code provided");
    }

    // Create Razorpay order (advance payment amount)
    const amountInPaise = Math.round(advancePayment * 100);
    const receipt = `receipt_${booking._id.toString().slice(-10)}_${Date.now()}`;
    console.log("💳 Creating Razorpay order with amount:", amountInPaise, "Receipt:", receipt);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: receipt,
      payment_capture: 1,
    });

    if (!order) {
      console.log("❌ Razorpay order creation failed");
      throw new Error("Razorpay order creation failed");
    }
    console.log("✅ Razorpay order created:", order.id);

    // Update booking with all fields including GST
    const updateData = {
      theatrePrice,
      totalPrice,
      status: "payment-initiated",
      advancePayment,
      extraPersonPrice,
      couponId: coupon ? coupon._id : null,
      couponCode: couponCode || "",
      couponAmount: couponAmount || 0,
      extraAddedPersonsForTheatre,
      cashType,
      remainingAmount,
      subTotal,
      create_type,
      planOfferPrice,
      razorpayOrderId: order.id,
      transactionStatus: "payment-initiated",
      logModifiedDate: logDate,
      expiryDateTime,
      redeemablePoints: redeemablePoints,
      
      // GST fields
      showGst: showGst !== undefined ? showGst : true,
      gstPercentage: gstPercentage || 18,
      gstAmount: gstAmount || 0,
      cgstAmount: cgstAmount || 0,
      sgstAmount: sgstAmount || 0,
      
      // Discount fields
      offeredDiscount: offeredDiscount || 0,
      offeredDiscountAmount: offeredDiscountAmount || 0
    };

    console.log("📝 Update data for booking:", JSON.stringify(updateData, null, 2));

    // Update booking
    await bookingModel.updateOne(
      { _id: bookingId },
      { $set: updateData }
    );

    console.log("✅ Booking updated successfully");

    // Update user's wallet with points
    if (redeemablePoints > 0 && (booking.userEmail || booking.userPhone)) {
      try {
        const user = await userModel.findOne({
          $or: [
            { email: booking.userEmail },
            { phone: booking.userPhone }
          ]
        });
        
        if (user) {
          await userModel.updateOne(
            { _id: user._id },
            { $inc: { walletPoints: redeemablePoints } }
          );
          console.log(`✅ Added ${redeemablePoints} points to user wallet`);
        }
      } catch (error) {
        console.error("❌ Error updating user wallet:", error);
      }
    }

    // Verify the update
    const updatedBooking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
    console.log("🔍 Verification - Updated booking fields:", {
      couponCode: updatedBooking.couponCode,
      couponAmount: updatedBooking.couponAmount,
      redeemablePoints: updatedBooking.redeemablePoints,
      gstPercentage: updatedBooking.gstPercentage,
      gstAmount: updatedBooking.gstAmount,
      cgstAmount: updatedBooking.cgstAmount,
      sgstAmount: updatedBooking.sgstAmount,
      offeredDiscount: updatedBooking.offeredDiscount,
      offeredDiscountAmount: updatedBooking.offeredDiscountAmount
    });

    console.log("🟢 ========== END updatebookingforPaymentRazorPay ==========");
    return res.status(200).json({
      success: true,
      message: "Razorpay order created successfully",
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        bookingId: booking._id,
        keyId: razorpay.key_id,
        couponCode,
        redeemablePoints: redeemablePoints
      },
    });

  } catch (err) {
    console.error("❌ Error in updateBookingForPaymentRazorPay:", err);
    console.error("❌ Error stack:", err.stack);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating payment order.",
      error: err.message,
    });
  }
};

// utils/couponGenerator.js
const generateCouponCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let couponCode = '';
  
  for (let i = 0; i < 8; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    couponCode += chars[randomIndex];
  }
  
  return couponCode;
};

const generateUniqueCouponCode = async (userId) => {
  let isUnique = false;
  let couponCode = '';
  
  while (!isUnique) {
    couponCode = generateCouponCode();
    
    // ✅ CORRECT: couponCodes array में check करो
    const existingUser = await userModel.findOne({ 
      'couponCodes.couponCode': couponCode 
    });
    
    if (!existingUser) {
      isUnique = true;
    }
  }
  
  return couponCode;
};


// ✅ CORRECTED: Complete Razorpay Payment
// exports.completeRazorpayPayment = async function (req, res) {
//   try {
//     const {
//       bookingId,
//       totalPrice,
//       advancePayment,
//       extraPersonPrice,
//       couponCode,
//       couponAmount,
//       extraAddedPersonsForTheatre,
//       cashType,
//       remainingAmount,
//       theatrePrice,
//       subTotal,
//       create_type,
//       planOfferPrice,
//       razorpayOrderId,
//       razorpayPaymentId,
//       razorpaySignature,
//     } = req.body;

//     console.log("🟡 ========== START completeRazorpayPayment ==========");
//     console.log("📦 Received request body:", JSON.stringify(req.body, null, 2));
//     console.log("🎫 couponCode received in complete payment:", couponCode);
//     console.log("💰 couponAmount received in complete payment:", couponAmount);

//     // Validate request
//     if (!bookingId || !razorpayPaymentId) {
//       console.log("❌ Validation failed: bookingId or razorpayPaymentId missing");
//       return res.status(400).json({
//         success: false,
//         message: "Booking ID and Payment ID are required.",
//       });
//     }

//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     // Fetch booking
//     console.log("🔍 Fetching booking with ID:", bookingId);
//     const booking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
//     if (!booking) {
//       console.log("❌ Booking not found for ID:", bookingId);
//       return res.status(404).json({ success: false, message: "Booking not found" });
//     }
//     console.log("✅ Booking found:", booking._id);

//     // ✅ Verify Payment with Razorpay
//     let paymentStatus = "failed";
//     let paymentDetails = null;

//     try {
//       paymentDetails = await razorpay.payments.fetch(razorpayPaymentId);
//       paymentStatus = paymentDetails.status;
//       console.log("✅ Payment status from Razorpay:", paymentStatus);
//     } catch (error) {
//       console.error("❌ Razorpay payment fetch error:", error);
//       // Try alternative method
//       try {
//         const payments = await razorpay.orders.fetchPayments(booking.razorpayOrderId);
//         if (payments.items.length > 0) {
//           paymentDetails = payments.items[0];
//           paymentStatus = paymentDetails.status;
//         }
//       } catch (error2) {
//         console.error("❌ Alternative payment check failed:", error2);
//       }
//     }

//     // ✅ Coupon check using couponCode
//     let coupon = null;
//     if (couponCode) {
//       console.log("🔍 Searching for coupon with code:", couponCode);
//       coupon = await couponModel.findOne({ couponCode: couponCode }, { name: 1, amount: 1, couponCode: 1, _id: 1 });
//       console.log("🎫 Coupon found in DB:", coupon);
//     } else {
//       console.log("ℹ️ No coupon code provided in complete payment");
//     }

//     // Generate invoice number
//     const invoiceNo = `IN${DateTime.now().toMillis()}`;

//     // ✅ Determine status based on actual payment status
//     let transactionStatus = "payment-failed";
//     let status = "booking-failed";

//     if (paymentStatus === "captured") {
//       transactionStatus = "completed";
//       status = "booking-confirmed";
//       console.log("✅ Payment captured - booking confirmed");
//     } else if (paymentStatus === "authorized") {
//       transactionStatus = "payment-initiated";
//       status = "payment-initiated";
//       console.log("ℹ️ Payment authorized but not captured yet");
//     }

//     // ✅ Update booking with actual payment status
//     const updateData = {
//       theatrePrice,
//       totalPrice,
//       status: status,
//       advancePayment,
//       extraPersonPrice,
//       couponId: coupon ? coupon._id : null,
//       couponCode: couponCode || "",
//       couponAmount: couponAmount || 0,
//       extraAddedPersonsForTheatre,
//       cashType,
//       remainingAmount,
//       subTotal,
//       create_type,
//       planOfferPrice,
//       razorpayPaymentId: razorpayPaymentId,
//       razorpaySignature: razorpaySignature,
//       transactionStatus: transactionStatus,
//       logModifiedDate: logDate,
//       ...(paymentStatus === "captured" && { 
//         invoice: "uploads/invoices/" + invoiceNo + ".pdf" 
//       }),
//     };

//     console.log("📝 Final update data for complete payment:", JSON.stringify(updateData, null, 2));
//     console.log("🎫 Final couponCode to be saved in complete payment:", updateData.couponCode);
//     console.log("💰 Final couponAmount to be saved in complete payment:", updateData.couponAmount);

//     // ✅ FIX: Update booking and fetch LATEST data
//     await bookingModel.updateOne(
//       { _id: bookingId },
//       { $set: updateData }
//     );

//     console.log("✅ Booking updated with complete payment details");

//     // 🔥 IMPORTANT: Fetch LATEST booking data for email and invoice
//     const updatedBooking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
    
//     if (!updatedBooking) {
//       throw new Error("Updated booking not found");
//     }

//     console.log("📊 LATEST Booking Data for Email:", {
//       totalPrice: updatedBooking.totalPrice,
//       advancePayment: updatedBooking.advancePayment,
//       remainingAmount: updatedBooking.remainingAmount,
//       orderId: updatedBooking.orderId,
//       date: updatedBooking.date,
//       time: updatedBooking.time,
//       theatreName: updatedBooking.theatreName
//     });

//     // Save payment record (use updatedBooking data)
//     const tx_uuid = uniqid();
//     const paymentRecord = new paymentModel({
//       bookingId: updatedBooking._id,
//       transactionId: tx_uuid,
//       razorpayPaymentId: razorpayPaymentId,
//       transactionStatus: transactionStatus,
//       totalPrice: updatedBooking.totalPrice,
//       advancePayment: updatedBooking.advancePayment,
//       extraPersonPrice: updatedBooking.extraPersonPrice,
//       extraAddedPersonsForTheatre: updatedBooking.extraAddedPersonsForTheatre,
//       paymentType: "online",
//       couponId: updatedBooking.couponId,
//       couponCode: updatedBooking.couponCode,
//       subtotal: updatedBooking.subTotal,
//       couponAmount: updatedBooking.couponAmount,
//       amount: updatedBooking.totalPrice,
//       orderId: updatedBooking.orderId,
//       userName: updatedBooking.userName,
//       userEmail: updatedBooking.userEmail,
//       userPhone: updatedBooking.userPhone,
//       remainingAmount: updatedBooking.remainingAmount,
//       orders: updatedBooking.products,
//       logModifiedDate: logDate,
//     });
//     await paymentRecord.save();

//     console.log("✅ Payment record saved");

//     // ✅ SEND EMAIL ONLY IF PAYMENT SUCCESSFUL
//     if (paymentStatus === "captured") {
//       // Generate invoice with LATEST data
//       await newgenerateInvoice({ 
//         invoiceNumber: invoiceNo, 
//         Date: logDate.slice(0, 10), 
//         booking: updatedBooking  // ✅ Use updatedBooking
//       }, updatedBooking._id);
      
//       // Send confirmation email with LATEST data
//       await sendBookingConfirmationEmail(updatedBooking, invoiceNo); // ✅ Use updatedBooking

//       console.log("🟢 ========== END completeRazorpayPayment - SUCCESS ==========");
//       return res.status(200).json({
//         success: true,
//         message: "Payment successful & booking confirmed",
//         data: {
//           bookingId: updatedBooking._id,
//           orderId: updatedBooking.orderId,
//           invoicePath: "uploads/invoices/" + invoiceNo + ".pdf",
//           transactionStatus: "completed",
//           bookingSource: "BingEnjoy",
//           couponCode: updatedBooking.couponCode,
//           totalPrice: updatedBooking.totalPrice,
//           advancePayment: updatedBooking.advancePayment,
//           remainingAmount: updatedBooking.remainingAmount
//         },
//       });
//     } else if (paymentStatus === "authorized") {
//       console.log("🟡 ========== END completeRazorpayPayment - PENDING ==========");
//       return res.status(200).json({
//         success: true,
//         message: "Payment initiated successfully",
//         data: {
//           bookingId: updatedBooking._id,
//           transactionStatus: "payment-initiated",
//           bookingSource: "BingEnjoy",
//           couponCode: updatedBooking.couponCode
//         },
//       });
//     } else {
//       console.log("🔴 ========== END completeRazorpayPayment - FAILED ==========");
//       return res.status(400).json({
//         success: false,
//         message: "Payment failed or not captured",
//         data: {
//           bookingId: updatedBooking._id,
//           transactionStatus: "payment-failed",
//           bookingSource: "BingEnjoy",
//           couponCode: updatedBooking.couponCode
//         },
//       });
//     }

//   } catch (err) {
//     console.error("❌ Error in completeRazorpayPayment:", err);
//     console.error("❌ Error stack:", err.stack);
//     return res.status(500).json({
//       success: false,
//       message: "Something went wrong while completing payment.",
//       error: err.message,
//     });
//   }
// };


exports.completeRazorpayPayment = async function (req, res) {
  try {
    const {
      bookingId,
      totalPrice,
      advancePayment,
      extraPersonPrice,
      couponCode,
      couponAmount,
      extraAddedPersonsForTheatre,
      cashType,
      remainingAmount,
      theatrePrice,
      subTotal,
      create_type,
      planOfferPrice,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      // GST fields
      showGst,
      gstPercentage,
      gstAmount,
      cgstAmount,
      sgstAmount,
      // Discount fields
      offeredDiscount,
      offeredDiscountAmount
    } = req.body;

    console.log("🟡 ========== START completeRazorpayPayment ==========");
    console.log("📦 Received request body:", JSON.stringify(req.body, null, 2));
    console.log("🎫 couponCode received in complete payment:", couponCode);
    console.log("📊 GST Details:", { showGst, gstPercentage, gstAmount, cgstAmount, sgstAmount });

    // Validate request
    if (!bookingId || !razorpayPaymentId) {
      console.log("❌ Validation failed: bookingId or razorpayPaymentId missing");
      return res.status(400).json({
        success: false,
        message: "Booking ID and Payment ID are required.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch booking
    console.log("🔍 Fetching booking with ID:", bookingId);
    const booking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      console.log("❌ Booking not found for ID:", bookingId);
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    console.log("✅ Booking found:", booking._id);

    // Verify Payment with Razorpay
    let paymentStatus = "failed";
    let paymentDetails = null;

    try {
      paymentDetails = await razorpay.payments.fetch(razorpayPaymentId);
      paymentStatus = paymentDetails.status;
      console.log("✅ Payment status from Razorpay:", paymentStatus);
    } catch (error) {
      console.error("❌ Razorpay payment fetch error:", error);
      try {
        const payments = await razorpay.orders.fetchPayments(booking.razorpayOrderId);
        if (payments.items.length > 0) {
          paymentDetails = payments.items[0];
          paymentStatus = paymentDetails.status;
        }
      } catch (error2) {
        console.error("❌ Alternative payment check failed:", error2);
      }
    }

    // Coupon check
    let coupon = null;
    if (couponCode) {
      console.log("🔍 Searching for coupon with code:", couponCode);
      coupon = await couponModel.findOne({ couponCode: couponCode }, { name: 1, amount: 1, couponCode: 1, _id: 1 });
    }

    // Generate invoice number
    const invoiceNo = `IN${DateTime.now().toMillis()}`;

    // Determine status based on actual payment status
    let transactionStatus = "payment-failed";
    let status = "booking-failed";

    if (paymentStatus === "captured") {
      transactionStatus = "completed";
      status = "booking-confirmed";
      console.log("✅ Payment captured - booking confirmed");
    } else if (paymentStatus === "authorized") {
      transactionStatus = "payment-initiated";
      status = "payment-initiated";
      console.log("ℹ️ Payment authorized but not captured yet");
    }

    // Update booking with all fields including GST
    const updateData = {
      theatrePrice,
      totalPrice,
      status: status,
      advancePayment,
      extraPersonPrice,
      couponId: coupon ? coupon._id : null,
      couponCode: couponCode || "",
      couponAmount: couponAmount || 0,
      extraAddedPersonsForTheatre,
      cashType,
      remainingAmount,
      subTotal,
      create_type,
      planOfferPrice,
      razorpayPaymentId: razorpayPaymentId,
      razorpaySignature: razorpaySignature,
      transactionStatus: transactionStatus,
      logModifiedDate: logDate,
      ...(paymentStatus === "captured" && { 
        invoice: "uploads/invoices/" + invoiceNo + ".pdf" 
      }),
      
      // GST fields
      showGst: showGst !== undefined ? showGst : true,
      gstPercentage: gstPercentage || 18,
      gstAmount: gstAmount || 0,
      cgstAmount: cgstAmount || 0,
      sgstAmount: sgstAmount || 0,
      
      // Discount fields
      offeredDiscount: offeredDiscount || 0,
      offeredDiscountAmount: offeredDiscountAmount || 0
    };

    console.log("📝 Final update data for complete payment:", JSON.stringify(updateData, null, 2));

    // Update booking
    await bookingModel.updateOne(
      { _id: bookingId },
      { $set: updateData }
    );

    console.log("✅ Booking updated with complete payment details");

    // Fetch LATEST booking data
    const updatedBooking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
    
    if (!updatedBooking) {
      throw new Error("Updated booking not found");
    }

    console.log("📊 LATEST Booking Data for Email:", {
      totalPrice: updatedBooking.totalPrice,
      advancePayment: updatedBooking.advancePayment,
      remainingAmount: updatedBooking.remainingAmount,
      orderId: updatedBooking.orderId,
      gstAmount: updatedBooking.gstAmount,
      cgstAmount: updatedBooking.cgstAmount,
      sgstAmount: updatedBooking.sgstAmount
    });

    // Save payment record with GST fields
    const tx_uuid = uniqid();
    const paymentRecord = new paymentModel({
      bookingId: updatedBooking._id,
      transactionId: tx_uuid,
      razorpayPaymentId: razorpayPaymentId,
      transactionStatus: transactionStatus,
      totalPrice: updatedBooking.totalPrice,
      advancePayment: updatedBooking.advancePayment,
      extraPersonPrice: updatedBooking.extraPersonPrice,
      extraAddedPersonsForTheatre: updatedBooking.extraAddedPersonsForTheatre,
      paymentType: "online",
      couponId: updatedBooking.couponId,
      couponCode: updatedBooking.couponCode,
      subtotal: updatedBooking.subTotal,
      couponAmount: updatedBooking.couponAmount,
      amount: updatedBooking.totalPrice,
      orderId: updatedBooking.orderId,
      userName: updatedBooking.userName,
      userEmail: updatedBooking.userEmail,
      userPhone: updatedBooking.userPhone,
      remainingAmount: updatedBooking.remainingAmount,
      orders: updatedBooking.products,
      logModifiedDate: logDate,
      
      // GST fields
      showGst: updatedBooking.showGst,
      gstPercentage: updatedBooking.gstPercentage,
      gstAmount: updatedBooking.gstAmount,
      cgstAmount: updatedBooking.cgstAmount,
      sgstAmount: updatedBooking.sgstAmount,
      
      // Discount fields
      offeredDiscount: updatedBooking.offeredDiscount,
      offeredDiscountAmount: updatedBooking.offeredDiscountAmount
    });
    await paymentRecord.save();

    console.log("✅ Payment record saved with GST details");

    // SEND EMAIL ONLY IF PAYMENT SUCCESSFUL
    if (paymentStatus === "captured") {
      // Generate invoice with LATEST data
      await newgenerateInvoice({ 
        invoiceNumber: invoiceNo, 
        Date: logDate.slice(0, 10), 
        booking: updatedBooking
      }, updatedBooking._id);
      
      // Send confirmation email with GST details
      await sendBookingConfirmationEmail(updatedBooking, invoiceNo);

      console.log("🟢 ========== END completeRazorpayPayment - SUCCESS ==========");
      return res.status(200).json({
        success: true,
        message: "Payment successful & booking confirmed",
        data: {
          bookingId: updatedBooking._id,
          orderId: updatedBooking.orderId,
          invoicePath: "uploads/invoices/" + invoiceNo + ".pdf",
          transactionStatus: "completed",
          bookingSource: "BingEnjoy",
          couponCode: updatedBooking.couponCode,
          totalPrice: updatedBooking.totalPrice,
          advancePayment: updatedBooking.advancePayment,
          remainingAmount: updatedBooking.remainingAmount,
          gstAmount: updatedBooking.gstAmount,
          cgstAmount: updatedBooking.cgstAmount,
          sgstAmount: updatedBooking.sgstAmount,
          offeredDiscount: updatedBooking.offeredDiscount,
          offeredDiscountAmount: updatedBooking.offeredDiscountAmount
        },
      });
    } else if (paymentStatus === "authorized") {
      console.log("🟡 ========== END completeRazorpayPayment - PENDING ==========");
      return res.status(200).json({
        success: true,
        message: "Payment initiated successfully",
        data: {
          bookingId: updatedBooking._id,
          transactionStatus: "payment-initiated",
          bookingSource: "BingEnjoy",
          couponCode: updatedBooking.couponCode
        },
      });
    } else {
      console.log("🔴 ========== END completeRazorpayPayment - FAILED ==========");
      return res.status(400).json({
        success: false,
        message: "Payment failed or not captured",
        data: {
          bookingId: updatedBooking._id,
          transactionStatus: "payment-failed",
          bookingSource: "BingEnjoy",
          couponCode: updatedBooking.couponCode
        },
      });
    }

  } catch (err) {
    console.error("❌ Error in completeRazorpayPayment:", err);
    console.error("❌ Error stack:", err.stack);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while completing payment.",
      error: err.message,
    });
  }
};

// ✅ CORRECTED: Send Booking Confirmation Email
// const sendBookingConfirmationEmail = async (booking, invoiceNo) => {
//   try {
//     // 🔥 Fetch latest booking data
//     const latestBooking = await bookingModel
//       .findOne({ _id: booking._id })
//       .populate("products") // in case add-ons are referenced
//       .lean();

//     if (!latestBooking) {
//       console.log("❌ Latest booking not found for email");
//       return;
//     }

//     console.log("📧 Preparing detailed email for:", latestBooking.userEmail);

//     const transporter = nodemailer.createTransport({
//       service: "gmail",
//       auth: { 
//         user: process.env.EMAIL_FROM, 
//         pass: process.env.EMAIL_PASSWORD 
//       },
//     });

//     // 🧁 Add-ons / Extras table
//     const addonsHTML = latestBooking.products?.length
//       ? latestBooking.products.map(p => `
//         <tr>
//           <td style="padding: 6px 8px; border: 1px solid #ddd;">${p.name}</td>
//           <td style="padding: 6px 8px; border: 1px solid #ddd;">${p.type || "-"}</td>
//           <td style="padding: 6px 8px; border: 1px solid #ddd;">${p.quantity || 1}</td>
//           <td style="padding: 6px 8px; border: 1px solid #ddd;">₹${p.price || 0}</td>
//         </tr>
//       `).join("")
//       : `<tr><td colspan="4" style="text-align:center; padding:8px;">No add-ons selected</td></tr>`;

//     const mailOptions = {
//       from: process.env.EMAIL_FROM,
//       to: latestBooking.userEmail,
//       subject: `🎉 Booking Confirmed – Order #${latestBooking.orderId}`,
//       html: `
//         <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #ddd;">
//           <div style="background-color: #015A65; color: white; padding: 20px;">
//             <h2 style="margin: 0;">Your Binge n Joy Booking is Confirmed! 🎉</h2>
//           </div>

//           <div style="padding: 20px;">
//             <p>Hi <strong>${latestBooking.userName}</strong>,</p>
//             <p>Thank you for booking with <strong>Binge n Joy</strong>! Your booking has been successfully confirmed. Here are your details:</p>

//             <h3 style="color: #015A65;">📅 Booking Details</h3>
//             <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
//               <tr><td><strong>Booking ID:</strong></td><td>${latestBooking._id}</td></tr>
//               <tr><td><strong>Order ID:</strong></td><td>${latestBooking.orderId}</td></tr>
//               <tr><td><strong>Theatre:</strong></td><td>${latestBooking.theatreName}</td></tr>
//               <tr><td><strong>Date:</strong></td><td>${latestBooking.date}</td></tr>
//               <tr><td><strong>Time:</strong></td><td>${latestBooking.time}</td></tr>
//               <tr><td><strong>Plan Type:</strong></td><td>${latestBooking.create_type || "Standard"}</td></tr>
//               <tr><td><strong>Total Guests:</strong></td><td>${latestBooking.totalPersons || 2}</td></tr>
//               <tr><td><strong>Extra Persons:</strong></td><td>${latestBooking.extraAddedPersonsForTheatre || 0}</td></tr>
//             </table>

//             <h3 style="color: #015A65;">🍕 Add-Ons / Extras</h3>
//             <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; border: 1px solid #ddd;">
//               <thead style="background: #f3f3f3;">
//                 <tr>
//                   <th style="padding: 6px 8px; border: 1px solid #ddd;">Name</th>
//                   <th style="padding: 6px 8px; border: 1px solid #ddd;">Type</th>
//                   <th style="padding: 6px 8px; border: 1px solid #ddd;">Qty</th>
//                   <th style="padding: 6px 8px; border: 1px solid #ddd;">Price</th>
//                 </tr>
//               </thead>
//               <tbody>${addonsHTML}</tbody>
//             </table>

//             <h3 style="color: #015A65;">💳 Payment Summary</h3>
//             <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
//               <tr><td><strong>Sub Total:</strong></td><td>₹${latestBooking.subTotal}</td></tr>
//               ${latestBooking.couponCode ? `<tr><td><strong>Coupon Applied:</strong></td><td>${latestBooking.couponCode} (-₹${latestBooking.couponAmount})</td></tr>` : ""}
//               <tr><td><strong>Advance Paid:</strong></td><td>₹${latestBooking.advancePayment}</td></tr>
//               <tr><td><strong>Remaining Amount:</strong></td><td>₹${latestBooking.remainingAmount}</td></tr>
//               <tr><td><strong>Total Amount:</strong></td><td><strong>₹${latestBooking.totalPrice}</strong></td></tr>
//               <tr><td><strong>Payment Mode:</strong></td><td>${latestBooking.cashType || "Online"}</td></tr>
//             </table>

//             <p>We look forward to hosting you soon! If you have any questions or need help, feel free to contact our support team.</p>

//             <p style="margin-top: 20px;">Warm regards,<br><strong>Binge n Joy Team</strong></p>
//           </div>

//           <div style="background: #f1f1f1; padding: 12px; text-align: center; font-size: 13px; color: #555;">
//             © ${new Date().getFullYear()} Binge n Joy. All rights reserved.
//           </div>
//         </div>
//       `,
//     };

//     await transporter.sendMail(mailOptions);
//     console.log("✅ Detailed booking confirmation email sent successfully (without invoice link)");

//   } catch (error) {
//     console.error("❌ Email Sending Error:", error);
//   }
// };



// ✅ MODIFIED: Send Booking Confirmation Email with GST Details
const sendBookingConfirmationEmail = async (booking, invoiceNo) => {
  try {
    // Fetch latest booking data
    const latestBooking = await bookingModel
      .findOne({ _id: booking._id })
      .populate("products")
      .lean();

    if (!latestBooking) {
      console.log("❌ Latest booking not found for email");
      return;
    }

    console.log("📧 Preparing detailed email with GST for:", latestBooking.userEmail);
    console.log("📊 Email GST Data:", {
      showGst: latestBooking.showGst,
      gstPercentage: latestBooking.gstPercentage,
      gstAmount: latestBooking.gstAmount,
      cgstAmount: latestBooking.cgstAmount,
      sgstAmount: latestBooking.sgstAmount,
      offeredDiscount: latestBooking.offeredDiscount,
      offeredDiscountAmount: latestBooking.offeredDiscountAmount
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { 
        user: process.env.EMAIL_FROM, 
        pass: process.env.EMAIL_PASSWORD 
      },
    });

    // Add-ons / Extras table
    const addonsHTML = latestBooking.products?.length
      ? latestBooking.products.map(p => `
        <tr>
          <td style="padding: 6px 8px; border: 1px solid #ddd;">${p.name}</td>
          <td style="padding: 6px 8px; border: 1px solid #ddd;">${p.type || "-"}</td>
          <td style="padding: 6px 8px; border: 1px solid #ddd;">${p.quantity || 1}</td>
          <td style="padding: 6px 8px; border: 1px solid #ddd;">₹${p.price || 0}</td>
        </tr>
      `).join("")
      : `<tr><td colspan="4" style="text-align:center; padding:8px;">No add-ons selected</td></tr>`;

    // GST breakdown HTML
    const gstHTML = latestBooking.showGst ? `
      <tr>
        <td><strong>CGST (${latestBooking.gstPercentage/2}%):</strong></td>
        <td>₹${(latestBooking.cgstAmount || 0).toFixed(2)}</td>
      </tr>
      <tr>
        <td><strong>SGST (${latestBooking.gstPercentage/2}%):</strong></td>
        <td>₹${(latestBooking.sgstAmount || 0).toFixed(2)}</td>
      </tr>
      <tr>
        <td><strong>GST Amount:</strong></td>
        <td>₹${(latestBooking.gstAmount || 0).toFixed(2)}</td>
      </tr>
    ` : '<tr><td colspan="2"><em>GST not applicable</em></td></tr>';

    // Discount HTML
    const discountHTML = (latestBooking.offeredDiscountAmount > 0 || latestBooking.couponAmount > 0) ? `
      ${latestBooking.offeredDiscountAmount > 0 ? `
        <tr>
          <td><strong>Special Discount:</strong></td>
          <td>- ₹${(latestBooking.offeredDiscountAmount || 0).toFixed(2)}</td>
        </tr>
      ` : ''}
      ${latestBooking.couponAmount > 0 ? `
        <tr>
          <td><strong>Coupon Discount (${latestBooking.couponCode || ''}):</strong></td>
          <td>- ₹${(latestBooking.couponAmount || 0).toFixed(2)}</td>
        </tr>
      ` : ''}
    ` : '';

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: latestBooking.userEmail,
      subject: `🎉 Booking Confirmed – Order #${latestBooking.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #ddd;">
          <div style="background-color: #015A65; color: white; padding: 20px;">
            <h2 style="margin: 0;">Your Binge n Joy Booking is Confirmed! 🎉</h2>
          </div>

          <div style="padding: 20px;">
            <p>Hi <strong>${latestBooking.userName}</strong>,</p>
            <p>Thank you for booking with <strong>Binge n Joy</strong>! Your booking has been successfully confirmed. Here are your details:</p>

            <h3 style="color: #015A65;">📅 Booking Details</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
              <tr><td><strong>Booking ID:</strong></td><td>${latestBooking._id}</td></tr>
              <tr><td><strong>Order ID:</strong></td><td>${latestBooking.orderId}</td></tr>
              <tr><td><strong>Theatre:</strong></td><td>${latestBooking.theatreName}</td></tr>
              <tr><td><strong>Date:</strong></td><td>${new Date(latestBooking.date).toLocaleDateString('en-IN')}</td></tr>
              <tr><td><strong>Time:</strong></td><td>${latestBooking.time}</td></tr>
              <tr><td><strong>Plan Type:</strong></td><td>${latestBooking.create_type || "Standard"}</td></tr>
              <tr><td><strong>Total Guests:</strong></td><td>${latestBooking.totalPersons || 2}</td></tr>
              <tr><td><strong>Extra Persons:</strong></td><td>${latestBooking.extraAddedPersonsForTheatre || 0}</td></tr>
            </table>

            <h3 style="color: #015A65;">🍕 Add-Ons / Extras</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; border: 1px solid #ddd;">
              <thead style="background: #f3f3f3;">
                <tr>
                  <th style="padding: 6px 8px; border: 1px solid #ddd;">Name</th>
                  <th style="padding: 6px 8px; border: 1px solid #ddd;">Type</th>
                  <th style="padding: 6px 8px; border: 1px solid #ddd;">Qty</th>
                  <th style="padding: 6px 8px; border: 1px solid #ddd;">Price</th>
                </tr>
              </thead>
              <tbody>${addonsHTML}</tbody>
            </table>

            <h3 style="color: #015A65;">💳 Payment Summary</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
              <tr><td><strong>Sub Total:</strong></td><td>₹${(latestBooking.subTotal || 0).toFixed(2)}</td></tr>
              
              ${discountHTML}
              
              ${gstHTML}
              
              <tr style="border-top: 2px solid #ddd;">
                <td><strong>Final Total (incl. GST):</strong></td>
                <td><strong>₹${(latestBooking.totalPrice || 0).toFixed(2)}</strong></td>
              </tr>
              <tr>
                <td><strong>Advance Paid:</strong></td>
                <td>₹${(latestBooking.advancePayment || 0).toFixed(2)}</td>
              </tr>
              <tr>
                <td><strong>Remaining Amount:</strong></td>
                <td>₹${(latestBooking.remainingAmount || 0).toFixed(2)}</td>
              </tr>
              <tr>
                <td><strong>Payment Mode:</strong></td>
                <td>${latestBooking.cashType || "Online"}</td>
              </tr>
            </table>

            ${latestBooking.redeemablePoints > 0 ? `
              <p style="background-color: #e8f5e9; padding: 10px; border-radius: 5px;">
                <strong>🎁 Reward Points Earned:</strong> ${latestBooking.redeemablePoints} points have been added to your account wallet.
              </p>
            ` : ''}

            <p>We look forward to hosting you soon! If you have any questions or need help, feel free to contact our support team.</p>

            <p style="margin-top: 20px;">Warm regards,<br><strong>Binge n Joy Team</strong></p>
          </div>

          <div style="background: #f1f1f1; padding: 12px; text-align: center; font-size: 13px; color: #555;">
            © ${new Date().getFullYear()} Binge n Joy. All rights reserved.
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Detailed booking confirmation email sent successfully with GST details");

  } catch (error) {
    console.error("❌ Email Sending Error:", error);
  }
};

// ✅ 3. Check Payment Status (Optional - for pending payments)
exports.checkPaymentStatus = async function (req, res) {
  try {
    const { bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Booking ID is required.",
      });
    }

    const booking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (!booking.razorpayPaymentId) {
      return res.status(400).json({
        success: false,
        message: "No payment ID found for this booking.",
      });
    }

    // Check payment status with Razorpay
    const payment = await razorpay.payments.fetch(booking.razorpayPaymentId);
    
    return res.status(200).json({
      success: true,
      data: {
        paymentStatus: payment.status,
        transactionStatus: booking.transactionStatus,
        bookingStatus: booking.status
      }
    });

  } catch (err) {
    console.error("❌ Error in checkPaymentStatus:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to check payment status.",
      error: err.message,
    });
  }
};



exports.getReferralByUserId = async function (req, res) {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    // Fetch user by userId and get referralCode directly from the user's document
    const user = await userModel.findOne(
      { _id: new ObjectId(userId) },
      { referralCode: 1, name: 1, email: 1, phone: 1 }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Return the user's referral code as a string
    return res.status(200).json({
      success: true,
      message: "Referral code fetched successfully",
      data: {
        user: {
          name: user.name,
          email: user.email,
          phone: user.phone
        },
        referralCode: user.referralCode || null,  // Single referral code string
      }
    });

  } catch (err) {
    console.log('❌ Get Referral Error:', err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching referral codes"
    });
  }
};



exports.getWalletAndBookingsByPhone = async function (req, res) {
  try {
    const { phone } = req.params;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "User phone number is required"
      });
    }

    // Fetch user by phone
    const user = await userModel.findOne(
      { phone: phone },
      { walletPoints: 1, name: 1, email: 1, phone: 1 }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Count bookings for this userPhone
    const bookingCount = await bookingModel.countDocuments({ userPhone: phone });

    // Return walletPoints + booking count
    return res.status(200).json({
      success: true,
      message: "Wallet points and bookings fetched successfully",
      data: {
        user: {
          name: user.name,
          email: user.email,
          phone: user.phone
        },
        walletPoints: user.walletPoints || 0,
        bookingCount: bookingCount
      }
    });

  } catch (err) {
    console.log('❌ Get Wallet & Bookings Error:', err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching wallet points and bookings"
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



exports.redeemWalletCoins = async function (req, res) {
  try {
    const { phone, bookingId, points, amount } = req.body;

    // Validation
    if (!phone || !bookingId || !points || !amount) {
      return res.status(400).json({
        success: false,
        message: "Phone, bookingId, points and amount are required"
      });
    }

    if (points <= 0 || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Points and amount must be greater than 0"
      });
    }

    // 1️⃣ FIND USER BY PHONE
    const user = await userModel.findOne({ phone: phone });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // 2️⃣ CHECK SUFFICIENT COINS
    if (user.walletPoints < points) {
      return res.status(400).json({
        success: false,
        message: `Insufficient coins. Available: ${user.walletPoints}, Requested: ${points}`
      });
    }

    // 3️⃣ FIND BOOKING
    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // 4️⃣ DEDUCT COINS FROM USER WALLET
    user.walletPoints -= points;
    await user.save();

    // 5️⃣ UPDATE BOOKING WITH REDEMPTION DETAILS - NO TRANSACTION ID
    booking.walletRedemption = {
      coinsRedeemed: points,
      amountRedeemed: amount,
      redeemedAt: new Date()
      // ❌ NO transactionId field
    };
    
    // Also update total discount in booking if you have that field
    if (booking.totalDiscount) {
      booking.totalDiscount = (booking.totalDiscount || 0) + amount;
    }
    
    await booking.save();

    // 6️⃣ SUCCESS RESPONSE
    return res.status(200).json({
      success: true,
      message: "Coins redeemed successfully",
      data: {
        user: {
          name: user.name,
          phone: user.phone,
          walletPoints: user.walletPoints
        },
        booking: {
          id: booking._id,
          orderId: booking.orderId,
          walletRedemption: booking.walletRedemption
        }
      }
    });

  } catch (error) {
    console.error("❌ Redeem Wallet Coins Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while redeeming coins",
      error: error.message
    });
  }
};
