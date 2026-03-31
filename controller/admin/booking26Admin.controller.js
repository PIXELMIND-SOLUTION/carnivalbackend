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
const adminModel = require("../../model/admin");
const staffModel = require("../../model/staff");

//var store = require("store");
var axios = require("axios");
const ejs = require("ejs");
const fs = require("fs");
const path = require("path");
//var sha256 = require("sha256");
//var uniqid = require("uniqid");
const { generateInvoice } = require("../../controller/web/invoice.controller");
const {
  newgenerateInvoice,
} = require("../../controller/web/invoice.controller");

require("dotenv").config();
const nodemailer = require("nodemailer");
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

exports.addbooking = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Calculate expiry date (15 minutes after logModifiedDate)
    const expiryDateTime = istDateTime.plus({ minutes: 15 }).toISO({ includeOffset: true });

    // Fetch the theatre details
    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1, offerPrice: 1, theatrePriceIncluded: 1 }
    );

    // Fetch the coupon details if a couponId is provided
    const coupon = req.body.couponId
      ? await couponModel.findOne(
          { _id: req.body.couponId },
          { name: 1, amount: 1, couponCode: 1 }
        )
      : null;

    // Fetch admin and staff details based on the user making the booking
    const admin = await adminModel.findOne({ _id: req.userId }, { name: 1 });
    const staff = await staffModel.findOne({ _id: req.userId }, { name: 1 });

    const count = await bookingModel.countDocuments();
    const data = await bookingModel.findOne().sort({ _id: -1 });
    const bookingNum =
      count > 0 ? (parseInt(data.orderId.substring(5)) || 0) + 1 : 1;
    const cId = String(bookingNum).padStart(5, "0");
    const orderId = "CRNVL" + cId;

    let bookingObj;

    // Default extraAddedPersons and extraPersonPrice to 0 if not provided
    const extraAddedPersons = req.body.extraAddedPersons || 0;
    const extraPersonPrice = req.body.extraPersonPrice || 399; // Default to 399 if not provided
    const totalExtraPersonPrice = extraAddedPersons * extraPersonPrice; // Ensure this is calculated

    // Calculate remaining amount
    const advancePayment = req.body.advancePayment || 0;
    const remainingAmount = req.body.totalPrice - advancePayment;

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
        extraPersonPrice: extraPersonPrice,
        totalExtraPersonPrice: totalExtraPersonPrice,
        extraAddedPersons: extraAddedPersons,
        advancePayment: advancePayment,
        remainingAmount: remainingAmount,
        adminId: admin ? req.userId : null,
        adminName: admin ? admin.name : "",
        staffId: staff ? req.userId : null,
        staffName: staff ? staff.name : "",
        cashType: req.body.cashType,
        paymentType: req.body.paymentType,
        source: req.body.source,
        logModifiedDate: logDate,
        expiryDateTime: expiryDateTime,
      };

      const updateResult = await bookingModel.updateOne(
        { _id: req.body.bookingId },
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
        theatrePrice: theatre ? theatre.offerPrice : 0,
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
        extraPersonPrice: extraPersonPrice,
        totalExtraPersonPrice: totalExtraPersonPrice,
        extraAddedPersons: extraAddedPersons,
        advancePayment: advancePayment,
        remainingAmount: remainingAmount,
        adminId: admin ? req.userId : null,
        adminName: admin ? admin.name : "",
        staffId: staff ? req.userId : null,
        staffName: staff ? staff.name : "",
        cashType: req.body.cashType,
        paymentType: req.body.paymentType,
        source: req.body.source,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
        expiryDateTime: expiryDateTime,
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

    // Fetch product details if any productId is provided in the request
    const productDetails = req.body.products || [];

    // Response including remainingAmount and product details
    res.status(200).json({
      success: true,
      message: "Booking processed successfully",
      bookingId: bookingObj ? bookingObj._id : req.body.bookingId,
      orderId: orderId,
      theatreName: theatre ? theatre.name : "",
      userName: req.body.userName,
      userEmail: req.body.userEmail,
      userPhone: req.body.userPhone,
      totalPrice: req.body.totalPrice,
      couponCode: coupon ? coupon.couponCode : null,
      couponAmount: req.body.couponAmount,
      remainingAmount: remainingAmount,
      totalExtraPersonPrice: totalExtraPersonPrice,
      extraAddedPersons: extraAddedPersons,
      extraPersonPrice: extraPersonPrice,
      advancePayment: req.body.advancePayment,
      decoration: req.body.decoration,
      status: req.body.status,
      paymentType: req.body.paymentType,
      cashType: req.body.cashType,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
      expiryDateTime: expiryDateTime,
      noOfPersons: req.body.noOfPersons,
      age: req.body.age,
      adminId: admin ? req.userId : null,
      adminName: admin ? admin.name : "",
      staffId: staff ? req.userId : null,
      staffName: staff ? staff.name : "",
      products: productDetails, // Include product details in the response
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//2 step: updating the occassion for the above booking
exports.updatebookingforoccasion = async function (req, res) {
  try {
    const { bookingId, occasionId, personName, totalPrice } = req.body;

    // Ensure bookingId and occasionId are provided and valid
    if (!bookingId || !occasionId) {
      return res.status(400).json({
        success: false,
        message: "Booking ID and Occasion ID are required.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch occasion details
    const occasion = await occasionModel.findOne(
      { _id: occasionId },
      { name: 1, price: 1 }
    );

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
          logModifiedDate: logDate,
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

    const bookingdata = await bookingModel.findOne({ _id: req.body.bookingId });

    // Check if bookingdata and products exist
    if (!bookingdata) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    let processedProducts =
      bookingdata.products?.filter((product) => product.type !== "cake") || [];

    // Add new products
    processedProducts = [...processedProducts, ...req.body.products];

    const updatedBookingCakes = await bookingModel.findByIdAndUpdate(
      req.body.bookingId,
      {
        $set: {
          products: processedProducts,
          totalPrice: req.body.totalPrice,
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

    const bookingdata = await bookingModel.findOne({ _id: req.body.bookingId });

    // Check if bookingdata and products exist
    if (!bookingdata) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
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
          totalPrice: req.body.totalPrice,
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

//update booking for payments
exports.updatebookingforPayment = async function (req, res) {
  try {
    console.log(req.body);
    const {
      bookingId,
      transactionId,
      transactionStatus,
      totalPrice,
      advancePayment,
      extraPersonPrice,
      couponId,
      couponAmount,
      extraAddedPersonsForTheatre,
      paymentType,
    } = req.body;

    // Ensure bookingId and required payment details are provided
    if (
      !bookingId ||
      !transactionId ||
      !transactionStatus ||
      totalPrice === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Booking ID, transaction details, and total price are required.",
      });
    }
    // Check if transactionId is an empty string
    if (transactionId === "") {
      return res.status(400).json({
        success: false,
        message: "Transaction ID cannot be an empty string.",
      });
    }

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch the booking details before updating
    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Fetch coupon details if couponId is provided
    let coupon = null;
    if (couponId) {
      coupon = await couponModel.findOne(
        { _id: couponId },
        { name: 1, amount: 1, couponCode: 1 }
      );
    }

    // Update the booking with the new payment details
    const payUpdated = await bookingModel.findByIdAndUpdate(
      bookingId,
      {
        $set: {
          transactionId,
          transactionStatus,
          totalPrice,
          //
          advancePayment,
          extraPersonPrice,
          couponId: couponId || null,
          couponAmount: couponAmount,
          extraAddedPersonsForTheatre,
          paymentType,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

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
        couponAmount: couponAmount,
        amount: totalPrice,
        orderId: booking.orderId,
        userName: booking.userName,
        userEmail: booking.userEmail,
        userPhone: booking.userPhone,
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
        theatrePrice: booking.theatrePrice,
        occasionPrice: booking.occasionPrice,
        remainingAmount: booking.remainingAmount,
        theatrePriceIncluded: booking.theatrePriceIncluded,
        planName: booking.planName,
        planOfferPrice: booking.planOfferPrice,
        products: booking.products,
        paymentRecord: paymentData,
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
      // to: booking.userEmail, // You can modify this if needed
      to: "shivaprasad.digitalraiz@gmail.com",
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

//this step is used while booking the #combo# i mean after the 2nd step @occasion comes here and goes to payment
exports.updatebookingforcombo = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const plan = await planModel.findOne(
      { _id: req.body.planId },
      { name: 1, price: 1, offerPrice: 1, theatrePriceIncluded: 1 }
    );

    // Check if plan is found
    if (!plan) {
      return res
        .status(404)
        .json({ success: false, message: "Plan not found" });
    }

    const product = await productModel.findOne({ _id: req.body.productId });

    const updatedBooking = await bookingModel.findByIdAndUpdate(
      { _id: req.body.bookingId },
      {
        $set: {
          planId: req.body.planId,
          planName: plan ? plan.name : "",
          planOfferPrice: req.body.planOfferPrice,
          planOfferPrice: plan ? plan.offerPrice : 0,
          theatrePriceIncluded: plan ? plan.theatrePriceIncluded : "",
          totalPrice: req.body.totalPrice,
          flavour: req.body.flavour,
          productId: req.body.productId,
          logModifiedDate: logDate,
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
