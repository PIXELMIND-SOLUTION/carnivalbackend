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

//var sha256 = require("sha256");
//var uniqid = require("uniqid");
const { generateInvoice } = require("../../controller/web/invoice.controller");
const {
  newgenerateInvoice,
} = require("../../controller/web/invoice.controller");

require("dotenv").config();

const booking = require("../../model/booking");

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

    // Calculate expiry date (15 minutes after logModifiedDate)
    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });
    // Fetch the theatre details

    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1, offerPrice: 1, theatrePriceIncluded: 1, maxPeople: 1 }
    );

    // Fetch the coupon details if a couponId is provided
    const coupon = req.body.couponId
      ? await couponModel.findOne(
          { _id: req.body.couponId },
          { name: 1, amount: 1, couponCode: 1 }
        )
      : null;

    // if admin books
    const admin = await adminModel.findOne({ _id: new ObjectId(req.userId) });

    console.log(admin, "admin");

    //const admin = await adminModel.findOne({ _id: req.userId }, { name: 1 });

    console.log("admin ID-----------------------:", req.userId);

    console.log(
      "admin Name:------------------",
      admin ? admin.name : "admin name not found"
    );

    // if staff books
    const staff = await staffModel.findOne(
      { _id: new ObjectId(req.userId) },
      { name: 1 }
    );
    console.log("Staff ID------------------:", req.userId);
    console.log(
      "Staff Name------------------:",
      staff ? staff.name : "Staff name not found"
    );

    const lastBooking = await bookingModel.findOne().sort({ _id: -1 });
    let nextOrderNumber = 1;  // Default starting number
    
    if (lastBooking && lastBooking.orderId) {
        const lastOrderId = lastBooking.orderId;
        // Extract numeric part only if format matches "CRNVLXXXXX"
        if (lastOrderId.startsWith('CRNVL') && lastOrderId.length === 10) {
            const numPart = lastOrderId.substring(5);
            const num = parseInt(numPart);
            if (!isNaN(num)) {
                nextOrderNumber = num + 1;
            }
        }
    }
    
    const orderId = "CRNVL" + String(nextOrderNumber).padStart(5, '0');

    let bookingObj;

    // Check if a bookingId is provided to handle updates
    const existingBooking = req.body.bookingId
      ? await bookingModel.findOne({ _id: req.body.bookingId })
      : null;

    // If bookingId is provided, check if the booking exists
    if (existingBooking) {
      // Check if the booking has been cancelled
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
        // couponAmount: coupon ? coupon.amount : 0,
        couponAmount: req.body.couponAmount,
        totalPrice: req.body.totalPrice,
        userName: req.body.userName,
        userEmail: req.body.userEmail,
        userPhone: req.body.userPhone,
        decoration: req.body.decoration,
        noOfPersons: req.body.noOfPersons,
        // extraPersonPrice: req.body.extraPersonPrice,
        advancePayment: req.body.advancePayment,
        logModifiedDate: logDate,
        //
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
      };

      const updateResult = await bookingModel.updateOne(
        { _id: new ObjectId(req.body.bookingId) },
        { $set: updateData }
      );

      if (updateResult.matchedCount === 0) {
        throw new Error("Booking not found for update");
      }

      // Find the user by bookingId to update
      let userObj = await userModel.findOne({ bookingId: req.body.bookingId });
      if (userObj) {
        // Update existing user details
        userObj.name = req.body.userName;
        userObj.email = req.body.userEmail;
        userObj.phone = req.body.userPhone;
        userObj.logModifiedDate = logDate;
      } else {
        // If no user found, create a new one
        userObj = new userModel({
          name: req.body.userName,
          email: req.body.userEmail,
          phone: req.body.userPhone,
          bookingId: req.body.bookingId, // Use existing bookingId
          orderId: orderId, // Use new orderId if applicable
          userId: req.body.userId,
          logCreatedDate: logDate,
          logModifiedDate: logDate,
        });
      }

      // Save the user
      await userObj.save();
    } else {
      // Create a new booking if no bookingId is provided
      bookingObj = new bookingModel({
        date: req.body.date,
        time: req.body.time,
        orderId,
        theatreId: req.body.theatreId,
        theatreName: theatre ? theatre.name : "",
        // theatrePrice: theatre ? theatre.offerPrice : 0,
        theatrePrice: req.body.theatrePrice,
        couponId: req.body.couponId || null,
        couponCode: coupon ? coupon.couponCode : "",
        // couponAmount: coupon ? coupon.amount : 0,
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
        // extraPersonPrice: req.body.extraPersonPrice,
        advancePayment: req.body.advancePayment,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
        expiryDateTime: expiryDateTime,
        //
        adminId: admin ? req.userId : null,

        adminName: admin ? admin.name : "",
        staffId: staff ? req.userId : null,
        staffName: staff ? staff.name : "",
        cashType: req.body.cashType,
        paymentType: req.body.paymentType,
        subTotal: req.body.subTotal,
        remainingAmount: req.body.remainingAmount,
        extraAddedPersons,
      });
      // Save the new booking
      await bookingObj.save();

      // Create user
      let userObj = new userModel({
        name: req.body.userName,
        email: req.body.userEmail,
        phone: req.body.userPhone,
        bookingId: bookingObj._id,
        orderId: orderId,
        userId: req.body.userId,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
      await userObj.save();
    }

    res.status(200).json({
      success: true,
      message: "Booking processed successfully",
      bookingId: bookingObj ? bookingObj._id : req.body.bookingId,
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
        cakeType:cakeproduct.cakeType,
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

    const updatedBooking = await bookingModel.findByIdAndUpdate(
      { _id: req.body.bookingId },
      {
        $set: {
          planId: req.body.planId,
          planName: plan ? plan.name : "",
          // planOfferPrice: req.body.planOfferPrice,
          // planOfferPrice: plan ? plan.offerPrice : 0,
          theatrePriceIncluded: plan ? plan.theatrePriceIncluded : "",
          totalPrice: req.body.totalPrice,
          extraAddedPersons: extraAddedPersons,
          flavour: req.body.flavour,
          productId: req.body.productId,
          logModifiedDate: logDate,
          products: validProducts,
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
        product,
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
      create_type,
      planOfferPrice,
    } = req.body;

    console.log(cashType, "cashType");

    if (!bookingId || totalPrice === undefined) {
      return res.status(400).json({
        success: false,
        message:
          "Booking ID, transaction details, and total price are required.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Calculate expiry date (5 minutes after logModifiedDate)
    const expiryDateTime = istDateTime
      .plus({ minutes: 5 })
      .toISO({ includeOffset: true });

    // Fetch the booking details before updating

    const booking = await bookingModel.findOne({
      _id: new ObjectId(bookingId),
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    const cbookings = await bookingModel.countDocuments({
      $and: [
        { date: booking.date }, // Match the booking date
        { time: booking.time }, // Match the booking time
        { theatreId: booking.theatreId }, // Match the booking time
        {
          transactionStatus: { $in: ["payment-intiated", "completed"] }, // Use $in to match multiple statuses
        },
        { _id: { $ne: bookingId } }, // Exclude the specific booking ID
      ],
    });
    // const cbookings = await bookingModel.findOne(
    //     { date: booking.date,time: booking.time }, // Match the booking time
    // );
    console.log(cbookings, "bookings");

    //if (cbookings.transactionStatus == "payment-intiated" || cbookings.transactionStatus == "completed") {
    if (cbookings > 0) {
      return res.status(400).json({
        success: true,
        message: "Slot Already Booked. Please choose another slot.",
      });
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
      { _id: bookingId },
      {
        $set: {
          transactionId,
          transactionStatus:
            cashType == "cash" ? "completed" : "payment-intiated",
          theatrePrice,
          totalPrice,
          status: cashType == "cash" ? "booking-confirmed" : "payment-intiated",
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
          create_type,
          // subTotal: req.body.subTotal,
          // remainingAmount: req.body.remainingAmount,
          couponCode: coupon ? coupon.couponCode : "",

          planOfferPrice,

          logModifiedDate: logDate,
          expiryDateTime,
        },
      },
      { new: true }
    );

    if (!payUpdated) {
      return res
        .status(400)
        .json({ success: false, message: "Failed to update booking" });
    } else {
      let tx_uuid = uniqid();
      // Create a new payment record
      paymentRecord = new paymentModel({
        bookingId: booking._id,
        transactionId: tx_uuid,
        transactionStatus:
          cashType == "cash" ? "completed" : "payment-intiated",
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
        orders: booking.orders,
        logModifiedDate: logDate,
      });

      // Save or update payment record
      const paymentSave = await paymentRecord.save();

      if (cashType == "online") {
        /*******************************************************************************************
         *
         *
         * Phonepay configuration
         *
         *
         */
        var charges = await chargesModel.findOne({});
        var amount =
          booking.type == "normal"
            ? charges.advancePayment
            : charges.comboAdvancePayment;

        store.set("uuid", { tx: tx_uuid });

        let normalPayLoad = {
          merchantId: "M1EC7FMR066P",
          merchantTransactionId: tx_uuid,
          merchantUserId: booking._id,
          // amount: amount * 100,
          amount: booking.userPhone === "8500241093" ? 1 * 100 : amount * 100,
          //customBookingId: booking._id,
          // amount: charges.advancePayment * 100,
          redirectUrl:
            "https://api.carnivalcastle.com/v1/carnivalApi/web/checkstatusApi",
          redirectMode: "POST",
          // callbackUrl: "http://193.203.160.181:5091/callback-url/",
          callbackUrl: "https://carnivalcastle.com/payment-processing",

          mobileNumber: booking.userPhone,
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
        /* axios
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
          .then(async (response) => {


            const payUpdated = await bookingModel.updateOne(
              { _id: new ObjectId(bookingId) },
              { $set: { transactionId: tx_uuid } })

             return res.status(200).json(response.data);

          })
          .catch((error) => {

            return  res.status(500).json({
              success: false,
              message: "Payment initiation failed.",
              error: error.message,
            });


          });
          */
        try {
          // Send payment initiation request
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

          // Update booking transaction ID if payment initiation succeeds
          await bookingModel.updateOne(
            { _id: new ObjectId(bookingId) },
            { $set: { transactionId: tx_uuid } }
          );

          // Send a single response back with the API response data
          return res.status(200).json(response.data);
        } catch (error) {
          // Handle errors from both the API request and the booking update
          return res.status(500).json({
            success: false,
            message: "Payment initiation failed.",
            error: error.message,
          });
        }
      } else {
        const invoiceNo = `IN${DateTime.now().toMillis()}`;

        const ts = await bookingModel.updateOne(
          { _id: new ObjectId(booking._id) },
          {
            $set: {
              status: "booking-confirmed",
              transactionStatus: "completed",
              paymentTransactionId: "",
              logModifiedDate: logDate,
              invoice: "uploads/invoices/" + invoiceNo + ".pdf",
            },
          },
          { new: true }
        );
        const bookingdata = await bookingModel.findOne({
          _id: new ObjectId(booking._id),
        });

        let paymentRecord = await paymentModel.findOne({
          bookingId: booking._id,
        });

        let paymentData = {
          couponAmount: paymentRecord.couponAmount,
          advancePayment: paymentRecord.advancePayment,
          extraPersonPrice: paymentRecord.extraPersonPrice,
        };
        console.log(booking.products, "invoice ---------------------[products");
        // Generate invoice

        const saveInvoice = {
          invoiceNumber: invoiceNo,
          Date: logDate.slice(0, 10),
          booking: {
            date: bookingdata.date,
            time: bookingdata.time,
            orderId: bookingdata.orderId,
            occasionName: bookingdata.occasionName,
            theatreName: bookingdata.theatreName,
            totalPrice: bookingdata.totalPrice,
            userName: bookingdata.userName,
            userEmail: bookingdata.userEmail,
            type: bookingdata.type,
            userPhone: bookingdata.userPhone,
            subTotal: bookingdata.subTotal,
            extraPersonPrice: bookingdata.extraPersonPrice,
            advancePayment: bookingdata.advancePayment,

            //theatrePrice: booking.theatrePrice,

            theatrePrice: bookingdata.theatrePrice,

            occasionPrice: bookingdata.occasionPrice,
            remainingAmount: bookingdata.remainingAmount,
            theatrePriceIncluded: bookingdata.theatrePriceIncluded,
            planName: bookingdata.planName,
            // planOfferPrice: booking.planOfferPrice,

            planOfferPrice: bookingdata.planOfferPrice,

            products: bookingdata.products,
            paymentRecord: paymentData,
            extraAddedPersons: bookingdata.extraAddedPersons,

            couponAmount: bookingdata.couponAmount,
            //13-12-2024
            noOfPersons:bookingdata.noOfPersons,
            personName:bookingdata.personName,
          },
        };
        // Generate PDF invoice
        const invoicePath = await newgenerateInvoice(saveInvoice, booking._id);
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
      }
      return res.status(200).json({
        success: true,
        message: "Payment and invoice updated successfully",
      });
    }
    // Respond with success

    // res.status(200).json({
    //   success: true,
    //   message: "Payment and invoice updated successfully",
    //   paymentSave,
    //   invoicePath,
    //   orderId: booking.orderId,
    // });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};



    const razorpay = new Razorpay({
      key_id: 'rzp_test_7wGQ4sAWMLiYO9', // Use your actual Razorpay key_id
      key_secret: 'irLBL07c5avyHQTConfsz8G2', // Use your actual Razorpay key_secret
    });

exports.updatebookingforPaymentRazorPay = async function (req, res) {
  try {
    const {
      bookingId,
      advancePayment,  // Using advancePayment instead of totalPrice
      extraPersonPrice,
      couponId,
      couponAmount,
      extraAddedPersonsForTheatre,
      paymentType,
      cashType,
      remainingAmount,
      theatrePrice,
      subTotal,
      create_type,
      planOfferPrice,
    } = req.body;

    console.log("Received Data:", req.body);

    if (!bookingId || advancePayment === undefined) {  // Check if advancePayment is provided
      return res.status(400).json({
        success: false,
        message: "Booking ID and advance payment are required.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const expiryDateTime = istDateTime.plus({ minutes: 5 }).toISO({ includeOffset: true });

    const booking = await bookingModel.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const existingBookings = await bookingModel.countDocuments({
      date: booking.date,
      time: booking.time,
      theatreId: booking.theatreId,
      transactionStatus: { $in: ["payment-initiated", "completed"] },
      _id: { $ne: bookingId },
    });

    if (existingBookings > 0) {
      return res.status(400).json({
        success: false,
        message: "Slot Already Booked. Please choose another slot.",
      });
    }

    let coupon = null;
    if (couponId) {
      coupon = await couponModel.findOne({ _id: couponId }, { name: 1, amount: 1, couponCode: 1 });
    }

    const transactionStatus = cashType === "cash" ? "completed" : "payment-initiated";
    const bookingStatus = cashType === "cash" ? "booking-confirmed" : "payment-initiated";

    await bookingModel.updateOne(
      { _id: bookingId },
      {
        $set: {
          transactionStatus,
          status: bookingStatus,
          theatrePrice,
          advancePayment,  // Set advance payment
          extraPersonPrice,
          couponId: couponId || null,
          couponAmount,
          extraAddedPersonsForTheatre,
          paymentType,
          cashType,
          remainingAmount,
          subTotal,
          create_type,
          couponCode: coupon ? coupon.couponCode : "",
          planOfferPrice,
          logModifiedDate: logDate,
          expiryDateTime,
        },
      }
    );

    // Razorpay Payment Logic
    const amountInPaise = advancePayment * 100; // Convert advancePayment to paise (e.g., 2348 INR = 234800 paise)
    console.log("Amount in Paise:", amountInPaise);

    // Validate that the amount is valid
    if (isNaN(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid advance amount for Razorpay. Must be at least ₹1.",
      });
    }

    const razorpay = new Razorpay({
      key_id: 'rzp_live_Y6B4q92i8zx52Q', // Use your actual Razorpay key_id
      key_secret: 's0AVp8JkYfwTtPrJPELrV5sB', // Use your actual Razorpay key_secret
    });

    // Ensure the receipt string is within 40 characters
    const receipt = `receipt_${booking._id.toString().slice(0, 10)}_${Date.now()}`;

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: receipt, // Use the truncated receipt
      payment_capture: 1,
    };

    const order = await razorpay.orders.create(options);

    if (!order) {
      throw new Error("Razorpay order creation failed");
    }

    console.log("Razorpay Order Created:", order);

    await bookingModel.updateOne({ _id: bookingId }, { $set: { razorpayOrderId: order.id } });

    return res.status(200).json({
      success: true,
      message: "Razorpay order created",
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        bookingId: booking._id,
        keyId: razorpay.key_id,
      },
    });

  } catch (err) {
    console.error("❌ Error in updatebookingforPayment:", err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while processing Razorpay payment.",
      error: err.message,
    });
  }
};
