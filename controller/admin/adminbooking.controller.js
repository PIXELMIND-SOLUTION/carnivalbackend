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
const mongoose = require("mongoose");
const { generateInvoice } = require("../../controller/web/invoice.controller");
var axios = require("axios");
const ejs = require("ejs");
const fs = require("fs");
const path = require("path");

require("dotenv").config();
const nodemailer = require("nodemailer");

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

//add booking
// exports.addbooking = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     // Fetch the theatre details
//     const theatre = await theatreModel.findOne(
//       { _id: req.body.theatreId },
//       { name: 1, offerPrice: 1, theatrePriceIncluded: 1 }
//     );

//     // Fetch slot, occasion, and coupon details
//     const slot = await slotsModel.findOne(
//       { _id: req.body.slotId },
//       { fromtime: 1, totime: 1 }
//     );
//     const occasion = await occasionModel.findOne(
//       { _id: req.body.occasionId },
//       { name: 1, price: 1 }
//     );
//     const coupon = await couponModel.findOne(
//       { _id: req.body.couponId },
//       { name: 1, amount: 1, couponCode: 1 }
//     );
//     const plan = await planModel.findOne(
//       { _id: req.body.planId },
//       { name: 1, price: 1, offerPrice: 1 }
//     );

//     // if admin books
//     const admin = await adminModel.findOne({ _id: req.userId }, { name: 1 });
//     // Console log the staffId and staffName
//     console.log("admin ID-----------------------:", req.userId);
//     console.log(
//       "admin Name:------------------",
//       admin ? admin.name : "admin name not found"
//     );

//     //if staff books
//     const staff = await staffModel.findOne({ _id: req.userId }, { name: 1 });

//     // Console log the staffId and staffName
//     console.log("Staff ID------------------:", req.userId);
//     console.log(
//       "Staff Name------------------:",
//       staff ? staff.name : "Staff name not found"
//     );

//     // Handle multiple products
//     const products = req.body.products || [];

//     // Validate the incoming calculation values
//     const {
//       subTotal,
//       totalPrice,
//       productTotalPrice,
//       extraPersonPrice,
//       gstAmount,
//       planPrice,
//       theatrePrice,
//     } = req.body;

//     // Create the orderId
//     const count = await bookingModel.countDocuments();
//     const data = await bookingModel.findOne().sort({ _id: -1 });
//     const bookingNum =
//       count > 0 ? (parseInt(data.orderId.substring(5)) || 0) + 1 : 1;
//     const cId = String(bookingNum).padStart(5, "0");
//     const orderId = "CRNVL" + cId;

//     // Create booking object
//     const bookingObj = new bookingModel({
//       date: req.body.date,
//       time: req.body.time,
//       orderId,
//       planId: req.body.planId,
//       planName: plan ? plan.name : "",
//       // planOfferPrice: planPrice,
//       planOfferPrice: plan ? plan.offerPrice : 0,
//       theatrePrice: req.body.theatrePrice,
//       theatreId: req.body.theatreId,
//       theatreName: theatre ? theatre.name : "",
//       //theatrePrice: theatre.offerPrice,
//       occasionId: req.body.occasionId,
//       occasionName: occasion ? occasion.name : "",
//       slotId: req.body.slotId,
//       // date: req.body.date,
//       // time: req.body.time,
//       products,
//       userName: req.body.userName,
//       userEmail: req.body.userEmail,
//       userPhone: req.body.userPhone,
//       age: req.body.age,
//       couponId: req.body.couponId || null,
//       couponCode: coupon ? coupon.couponCode : "",
//       //
//       //couponAmount: coupon ? coupon.amount : 0,
//       couponAmount: req.body.couponAmount,
//       gst: req.body.gst,
//       noOfPersons: req.body.noOfPersons,
//       personName: req.body.personName,
//       type: req.body.type,
//       status: req.body.status,
//       extraPersonPrice: req.body.extraPersonPrice,
//       subTotal: req.body.subTotal,
//       productTotalPrice: req.body.productTotalPrice,
//       totalPrice: req.body.totalPrice,
//       //admin
//       adminId: admin ? req.userId : null,
//       adminName: admin ? admin.name : "",
//       //staffs
//       staffId: staff ? req.userId : null,
//       staffName: staff ? staff.name : "",
//       //
//       paymentType: req.body.paymentType,
//       advancePayment: req.body.advancePayment,
//       remainingAmount: req.body.remainingAmount,
//       //
//       userAge: req.body.userAge,
//       userNameforCake: req.body.userNameforCake,
//       //
//       extraPersonPrice: req.body.extraPersonPrice,
//       theatrePrice: theatre ? theatre.offerPrice : 0,
//       occasionPrice: occasion ? occasion.price : 0,
//       decoration: req.body.decoration,
//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     });

//     const saveOrder = await bookingObj.save();

//     // Store user details
//     const userObj = new userModel({
//       name: req.body.userName,
//       email: req.body.userEmail,
//       phone: req.body.userPhone,
//       bookingId: saveOrder._id,
//       orderId: saveOrder.orderId,
//       userId: req.body.userId,
//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     });
//     const saveUser = await userObj.save();

//     // Save payment details
//     if (saveOrder) {
//       const paymentObj = new paymentModel({
//         bookingId: saveOrder._id,
//         orderId: saveOrder.orderId,
//         amount: totalPrice,
//         transactionId: req.body.transactionId,
//         transactionStatus: req.body.transactionStatus,
//         userName: saveOrder.userName,
//         userEmail: saveOrder.userEmail,
//         userPhone: saveOrder.userPhone,
//         couponCode: saveOrder.couponCode,
//         amount: saveOrder.totalPrice,
//         gst: saveOrder.gst,
//         subtotal: saveOrder.subTotal,
//         //
//         couponAmount: saveOrder.couponAmount,
//         couponId: saveOrder.couponId,
//         //payments
//         paymentType: saveOrder.paymentType,
//         advancePayment: saveOrder.advancePayment,
//         remainingAmount: saveOrder.remainingAmount,
//         logCreatedDate: logDate,
//         logModifiedDate: logDate,
//       });

//       const savePayment = await paymentObj.save();
//       const invoiceNo = `IN${DateTime.now().toMillis()}`;

//       const saveInvoice = {
//         invoiceNumber: invoiceNo,
//         // Date: logDate.slice(0, 10),
//         Date: logDate.slice(0, 10),

//         date: saveOrder.date,
//         time: saveOrder.time,
//         orderId: saveOrder.orderId,
//         occasionName: saveOrder.occasionName,
//         theatreName: saveOrder.theatreName,
//         gst: saveOrder.gst,
//         subTotal: saveOrder.subTotal,
//         totalPrice: saveOrder.totalPrice,
//         userName: saveOrder.userName,
//         userEmail: saveOrder.userEmail,
//         userPhone: saveOrder.userPhone,
//         couponAmount: saveOrder.couponAmount,
//         theatrePrice: saveOrder.theatrePrice,
//         occasionPrice: saveOrder.occasionPrice,
//         advancePayment: saveOrder.advancePayment,
//         remainingAmount: saveOrder.remainingAmount,
//         extraPersonPrice: saveOrder.extraPersonPrice,
//         orders: saveOrder,
//       };
//       const r = await generateInvoice(saveInvoice, req, saveOrder._id);
//       console.log(r, "rrrrrrrrrrrrrrrrrr");

//       //------------------------- START EMAIL FUNCTIONALIY ----- FOR USER ---------------------//
//       const transporter = nodemailer.createTransport({
//         service: "gmail",
//         auth: {
//           user: process.env.EMAIL_FROM,
//           pass: process.env.EMAIL_PASSWORD,
//         },
//       });

//       // Load the email template
//       const templatePath = path.join(
//         __dirname,
//         "../../views/invoiceTemplate.ejs"
//       );
//       const template = fs.readFileSync(templatePath, "utf-8");
//       const emailData = {
//         invoiceNumber: invoiceNo,
//         ...saveInvoice,
//       };

//       const mailOptions = {
//         from: process.env.EMAIL_FROM,
//         // to: saveOrder.userEmail,
//         to: "shivaprasad.digitalraiz@gmail.com",
//         subject: `Your Invoice: ${invoiceNo}`,
//         html: ejs.render(template, emailData),
//         attachments: [
//           {
//             filename: `${invoiceNo}.pdf`, // Name of the attachment file
//             path: r, // Path to the file on the server
//             contentType: "application/pdf", // MIME type of the file
//           },
//           // You can add more attachments here if needed
//         ],
//       };

//       transporter.sendMail(mailOptions, function (error, info) {
//         if (error) {
//           console.log("Error sending email:", error);
//         } else {
//           console.log("Email sent successfully:", info.response);
//         }
//       });

//       //------------------------- END EMAIL FUNCTIONALIY -----------------------------//

//       if (savePayment) {
//         res.status(200).json({
//           success: true,
//           message: "Booking created successfully",
//           orderId: saveOrder.orderId,
//         });
//       } else {
//         res.status(400).json({
//           success: false,
//           message: "Failed to create payment details",
//         });
//       }
//     } else {
//       res.status(400).json({
//         success: false,
//         message: "Failed to create booking",
//       });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

//20th sep
exports.addbooking = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch the theatre details
    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1, offerPrice: 1, theatrePriceIncluded: 1 }
    );

    // Fetch slot, occasion, and coupon details
    const slot = await slotsModel.findOne(
      { _id: req.body.slotId },
      { fromtime: 1, totime: 1 }
    );
    const occasion = await occasionModel.findOne(
      { _id: req.body.occasionId },
      { name: 1, price: 1 }
    );
    const coupon = await couponModel.findOne(
      { _id: req.body.couponId },
      { name: 1, amount: 1, couponCode: 1 }
    );
    const plan = await planModel.findOne(
      { _id: req.body.planId },
      { name: 1, price: 1, offerPrice: 1, theatrePriceIncluded: 1 }
    );

    // if admin books
    const admin = await adminModel.findOne({ _id: req.userId }, { name: 1 });
    console.log("admin ID-----------------------:", req.userId);
    console.log(
      "admin Name:------------------",
      admin ? admin.name : "admin name not found"
    );

    // if staff books
    const staff = await staffModel.findOne({ _id: req.userId }, { name: 1 });
    console.log("Staff ID------------------:", req.userId);
    console.log(
      "Staff Name------------------:",
      staff ? staff.name : "Staff name not found"
    );

    // Handle multiple products
    const products = req.body.products || [];

    // Validate the incoming calculation values
    const {
      subTotal,
      totalPrice,
      productTotalPrice,
      extraPersonPrice,
      gstAmount,
      planPrice,
      theatrePrice,
    } = req.body;

    // Create the orderId
    const count = await bookingModel.countDocuments();
    const data = await bookingModel.findOne().sort({ _id: -1 });
    const bookingNum =
      count > 0 ? (parseInt(data.orderId.substring(5)) || 0) + 1 : 1;
    const cId = String(bookingNum).padStart(5, "0");
    const orderId = "CRNVL" + cId;

    // Check if booking already exists

    let bookingObj;

    var status='';

    if (req.body.id) {
      // Update booking using updateOne if an ID is provided
      const updateData = {
        date: req.body.date,
        time: req.body.time,
        orderId: orderId,
        planId: req.body.planId,
        planName: plan ? plan.name : "",
        planOfferPrice: plan ? plan.offerPrice : 0,
        theatrePrice:
          req.body.theatrePrice || (theatre ? theatre.offerPrice : 0),
        theatreId: req.body.theatreId,
        theatreName: theatre ? theatre.name : "",
        occasionId: req.body.occasionId,
        occasionName: occasion ? occasion.name : "",
        slotId: req.body.slotId,
        products: products,
        userName: req.body.userName,
        userEmail: req.body.userEmail,
        userPhone: req.body.userPhone,
        age: req.body.age,
        couponId: req.body.couponId || null,
        couponCode: coupon ? coupon.couponCode : "",
        couponAmount: req.body.couponAmount,
        gst: req.body.gst,
        noOfPersons: req.body.noOfPersons,
        personName: req.body.personName,
        type: req.body.type,
        status: "pending",
        extraPersonPrice: req.body.extraPersonPrice,
        subTotal: req.body.subTotal,
        productTotalPrice: req.body.productTotalPrice,
        totalPrice: req.body.totalPrice,
        adminId: admin ? req.userId : null,
        adminName: admin ? admin.name : "",
        staffId: staff ? req.userId : null,
        staffName: staff ? staff.name : "",
        paymentType: req.body.paymentType,
        advancePayment: req.body.advancePayment,
        remainingAmount: req.body.remainingAmount,
        userAge: req.body.userAge,
        userNameforCake: req.body.userNameforCake,
        occasionPrice: occasion ? occasion.price : 0,
        theatrePriceIncluded: plan ? plan.theatrePriceIncluded : "",
        decoration: req.body.decoration,
        cashType: req.body.cashType,
        productId: req.body.productId,
        logModifiedDate: logDate,
      };

      // Update the document if it exists
      const updateResult = await bookingModel.updateOne(
        { _id: req.body.id },
        { $set: updateData }
      );

      if (updateResult.matchedCount === 0) {
        // If no document was found, handle it accordingly (e.g., throw an error or create a new booking)
        throw new Error("Booking not found for update");
      }
    } else {
      // Create a new booking if no ID is provided
      bookingObj = new bookingModel({
        date: req.body.date,
        time: req.body.time,
        orderId,
        planId: req.body.planId,
        planName: plan ? plan.name : "",
        planOfferPrice: plan ? plan.offerPrice : 0,
        theatrePrice:
          req.body.theatrePrice || (theatre ? theatre.offerPrice : 0),
        theatreId: req.body.theatreId,
        theatreName: theatre ? theatre.name : "",
        occasionId: req.body.occasionId,
        occasionName: occasion ? occasion.name : "",
        slotId: req.body.slotId,
        products,
        userName: req.body.userName,
        userEmail: req.body.userEmail,
        userPhone: req.body.userPhone,
        age: req.body.age,
        couponId: req.body.couponId || null,
        couponCode: coupon ? coupon.couponCode : "",
        couponAmount: req.body.couponAmount,
        gst: req.body.gst,
        noOfPersons: req.body.noOfPersons,
        personName: req.body.personName,
        type: req.body.type,
        status: req.body.status,
        extraPersonPrice: req.body.extraPersonPrice,
        subTotal: req.body.subTotal,
        productTotalPrice: req.body.productTotalPrice,
        totalPrice: req.body.totalPrice,
        adminId: admin ? req.userId : null,
        adminName: admin ? admin.name : "",
        staffId: staff ? req.userId : null,
        staffName: staff ? staff.name : "",
        paymentType: req.body.paymentType,
        advancePayment: req.body.advancePayment,
        remainingAmount: req.body.remainingAmount,
        userAge: req.body.userAge,
        userNameforCake: req.body.userNameforCake,
        occasionPrice: occasion ? occasion.price : 0,
        theatrePriceIncluded: plan ? plan.theatrePriceIncluded : "",
        decoration: req.body.decoration,
        cashType: req.body.cashType,
        productId: req.body.productId,
        logCreatedDate: logDate,
        logModifiedDate: logDate, // Set both created and modified date for new bookings
      });
      // Save the new booking
      await bookingObj.save();
    }

    // Store or update user details
    let userObj = await userModel.findOne({ bookingId: bookingObj._id });
    if (!userObj) {
      userObj = new userModel({
        name: req.body.userName,
        email: req.body.userEmail,
        phone: req.body.userPhone,
        bookingId: bookingObj._id,
        orderId: bookingObj.orderId,
        userId: req.body.userId,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
    } else {
      userObj.name = req.body.userName;
      userObj.email = req.body.userEmail;
      userObj.phone = req.body.userPhone;
      userObj.logModifiedDate = logDate;
    }
    const saveUser = await userObj.save();

    // Save or update payment details
    let paymentObj = await paymentModel.findOne({ bookingId: bookingObj._id });
    if (!paymentObj) {
      paymentObj = new paymentModel({
        bookingId: bookingObj._id,
        orderId: bookingObj.orderId,
        amount: totalPrice,
        transactionId: req.body.transactionId,
        transactionStatus: req.body.transactionStatus,
        userName: bookingObj.userName,
        userEmail: bookingObj.userEmail,
        userPhone: bookingObj.userPhone,
        couponCode: bookingObj.couponCode,
        amount: bookingObj.totalPrice,
        gst: bookingObj.gst,
        subtotal: bookingObj.subTotal,
        couponAmount: bookingObj.couponAmount,
        couponId: bookingObj.couponId,
        paymentType: bookingObj.paymentType,
        advancePayment: bookingObj.advancePayment,
        remainingAmount: bookingObj.remainingAmount,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });
    } else {
      paymentObj.amount = totalPrice;
      paymentObj.transactionId = req.body.transactionId;
      paymentObj.transactionStatus = req.body.transactionStatus;
      paymentObj.logModifiedDate = logDate;
    }
    const savePayment = await paymentObj.save();

    const invoiceNo = `IN${DateTime.now().toMillis()}`;
    const saveInvoice = {
      invoiceNumber: invoiceNo,
      Date: logDate.slice(0, 10),
      date: bookingObj.date,
      time: bookingObj.time,
      orderId: bookingObj.orderId,
      occasionName: bookingObj.occasionName,
      theatreName: bookingObj.theatreName,
      gst: bookingObj.gst,
      subTotal: bookingObj.subTotal,
      totalPrice: bookingObj.totalPrice,
      userName: bookingObj.userName,
      userEmail: bookingObj.userEmail,
      userPhone: bookingObj.userPhone,
      couponAmount: bookingObj.couponAmount,
      theatrePrice: bookingObj.theatrePrice,
      occasionPrice: bookingObj.occasionPrice,
      advancePayment: bookingObj.advancePayment,
      remainingAmount: bookingObj.remainingAmount,

      orders: bookingObj,
    };

    const r = await generateInvoice(saveInvoice, req, bookingObj._id);
    console.log(r, "rrrrrrrrrrrrrrrrrr");

    //------------------------- START EMAIL FUNCTIONALITY ----- FOR USER ---------------------//
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_FROM,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    // Load the email template
    const templatePath = path.join(
      __dirname,
      "../../views/invoiceTemplate.ejs"
    );
    const template = fs.readFileSync(templatePath, "utf-8");
    const emailData = {
      invoiceNumber: invoiceNo,
      ...saveInvoice,
    };

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: "shivaprasad.digitalraiz@gmail.com",
      subject: `Your Invoice: ${invoiceNo}`,
      html: ejs.render(template, emailData),
      attachments: [
        {
          filename: `${invoiceNo}.pdf`,
          path: r,
          contentType: "application/pdf",
        },
      ],
    };

    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log("Error sending email:", error);
      } else {
        console.log("Email sent successfully:", info.response);
      }
    });
    //------------------------- END EMAIL FUNCTIONALITY -----------------------------//

    if (savePayment) {
      res.status(200).json({
        success: true,
        message: "Booking created/updated successfully",
        orderId: bookingObj.orderId,
        bookingId: bookingObj._id,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Failed to create/update payment details",
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//getstaffbookings
exports.getStaffBookings = async function (req, res) {
  try {
    const { fromDate, toDate, staffId } = req.body;

    // let condition = {};
    // let regex = new RegExp(req.body.searchQuery, "i");

    // if (req.query.searchQuery !== "" && req.body.searchQuery) {
    //   condition = {
    //     $or: [{ staffName: regex }, { userName: regex }],
    //   };
    // }
    const searchQuery = req.query.searchQuery || req.body.searchQuery;
    let condition = {};
    let regex = new RegExp(searchQuery, "i");

    // Check if searchQuery is provided and not empty
    if (searchQuery && searchQuery !== "") {
      condition.$or = [
        { staffName: regex },
        { userName: regex },
        { userPhone: regex },
      ];
    }

    var dates = req.body.logCreatedDate;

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

    if (staffId && staffId !== "") {
      condition.staffId = new mongoose.Types.ObjectId(staffId);
    }
    let serviceman = await bookingModel
      .aggregate([
        {
          $lookup: {
            from: "staffs",
            localField: "staffId",
            foreignField: "_id",
            as: "staff",
          },
        },
        {
          $unwind: {
            path: "$staff",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 1,
            orderId: 1,
            date: 1,
            time: 1,
            theatreId: 1,
            theatreName: 1,
            occasionId: 1,
            occasionName: 1,
            products: 1,
            couponId: 1,
            couponCode: 1,
            couponAmount: 1,
            planId: 1,
            planName: 1,
            planOfferPrice: 1,
            noOfPersons: 1,
            gst: 1,
            subTotal: 1,
            totalPrice: 1,
            userName: 1,
            userEmail: 1,
            userPhone: 1,
            type: 1,
            status: 1,
            staffId: 1,
            logCreatedDate: 1,
            logModifiedDate: 1,
            staffName: "$staff.name",
            staffPhone: "$staff.phone",
            staffEmail: "$staff.email",
            staffAddress: "$staff.address",
          },
        },
        // {
        //   $match: condition,
        // },
        {
          $match: {
            staffId: { $ne: null }, // Match documents where staffId is not null
            ...condition, // Include any additional conditions
          },
        },
      ])
      .sort({ logCreatedDate: -1 });

    console.log(serviceman, "sewrrr");

    //
    serviceman = await Promise.all(
      serviceman.map(async (val) => {
        const staffId = val.staffId; // Use staffId from the booking document

        //const staffId = new mongoose.Types.ObjectId(val._id);
        // Aggregate bookings by status
        const bookingAggregation = await bookingModel.aggregate([
          {
            $match: {
              // staffId: staffId,
              staffId: new mongoose.Types.ObjectId(staffId),
            },
          },
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
          {
            $group: {
              _id: null,
              statuses: {
                $push: {
                  status: "$_id",
                  count: "$count",
                },
              },
            },
          },
        ]);

        // Extract counts for each status
        const countsByStatus = (
          (bookingAggregation[0] && bookingAggregation[0].statuses) ||
          []
        ).reduce((acc, item) => {
          acc[item.status] = item.count;
          return acc;
        }, {});

        const pendingCount = countsByStatus["pending"] || 0;
        const completedCount = countsByStatus["completed"] || 0;
        const cancelledCount = countsByStatus["cancelled"] || 0;

        return {
          ...val,
          PendingBookings: pendingCount,
          CompletedBookings: completedCount,
          CancelledBookings: cancelledCount,
        };
      })
    );

    // Get booking counts for each staffId

    let staffEcxcell = await Promise.all(
      serviceman.map(async (val) => ({
        orderId: val.orderId,
        date: val.date,
        time: val.time,
        // theatreId: val.theatreId,
        theatreName: val.theatreName,
        // occasionId: val.occasionId,
        occasionName: val.occasionName,
        couponId: val.couponId,
        couponAmount: val.couponAmount,
        couponCode: val.couponCode,
        // planId: val.planId,
        planName: val.planName,
        planOfferPrice: val.planOfferPrice,
        noOfPersons: val.noOfPersons,
        gst: val.gst,
        subTotal: val.subTotal,
        totalPrice: val.totalPrice,
        userName: val.userName,
        userEmail: val.userEmail,
        userPhone: val.userPhone,
        type: val.type,
        status: val.status,
        // staffId: val.staffId,
        // logCreatedDate: val.logCreatedDate,
        // logModifiedDate: val.logModifiedDate,
        staffName: val.staffName,
        staffPhone: val.staffPhone,
        staffPhone: val.staffPhone,
        staffEmail: val.staffEmail,
        staffAddress: val.staffAddress,
      }))
    );

    return res.status(200).json({
      success: true,
      message: "Data has been retrieved successfully",
      Data: serviceman,
      staffEcxcell,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//update booking
exports.updateBooking = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch the theatre details
    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1, offerPrice: 1, theatrePriceIncluded: 1 }
    );

    // Fetch slot, occasion, and coupon details
    const slot = await slotsModel.findOne(
      { _id: req.body.slotId },
      { fromtime: 1, totime: 1 }
    );
    const occasion = await occasionModel.findOne(
      { _id: req.body.occasionId },
      { name: 1 }
    );
    const coupon = await couponModel.findOne(
      { _id: req.body.couponId },
      { name: 1, amount: 1, couponCode: 1 }
    );
    const plan = await planModel.findOne(
      { _id: req.body.planId },
      { name: 1, price: 1, offerPrice: 1 }
    );

    // Handle multiple products
    const products = req.body.products || [];

    // Validate the incoming calculation values
    const {
      subTotal,
      totalPrice,
      productTotalPrice,
      extraPersonPrice,
      gstAmount,
      planPrice,
      theatrePrice,
    } = req.body;

    // Update booking object
    const updatedBooking = {
      date: req.body.date,
      time: req.body.time,
      planId: req.body.planId,
      planName: plan ? plan.name : "",
      planOfferPrice: plan ? plan.offerPrice : 0,
      theatrePrice: req.body.theatrePrice,
      theatreId: req.body.theatreId,
      theatreName: theatre ? theatre.name : "",
      occasionId: req.body.occasionId,
      occasionName: occasion ? occasion.name : "",
      slotId: req.body.slotId,
      date: req.body.date,
      time: req.body.time,
      products,
      userName: req.body.userName,
      userEmail: req.body.userEmail,
      userPhone: req.body.userPhone,
      couponId: req.body.couponId || null,
      couponCode: coupon ? coupon.couponCode : "",
      couponAmount: req.body.couponAmount,
      gst: req.body.gst,
      noOfPersons: req.body.noOfPersons,
      type: req.body.type,
      status: req.body.status,
      extraPersonPrice: req.body.extraPersonPrice,
      subTotal: req.body.subTotal,
      productTotalPrice: req.body.productTotalPrice,
      totalPrice: req.body.totalPrice,
      paymentType: req.body.paymentType,
      advancePayment: req.body.advancePayment,
      remainingAmount: req.body.remainingAmount,
      logModifiedDate: logDate,
    };

    const updatedOrder = await bookingModel.findOneAndUpdate(
      { _id: req.params.id },
      { $set: updatedBooking },
      { new: true }
    );

    // Update user details if needed
    const updatedUser = await userModel.findOneAndUpdate(
      { bookingId: updatedOrder._id },
      {
        $set: {
          name: req.body.userName,
          email: req.body.userEmail,
          phone: req.body.userPhone,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    // Save payment details if needed
    const updatedPayment = await paymentModel.findOneAndUpdate(
      { bookingId: updatedOrder._id },
      {
        $set: {
          amount: totalPrice,
          transactionId: req.body.transactionId,
          transactionStatus: req.body.transactionStatus,
          userName: updatedOrder.userName,
          userEmail: updatedOrder.userEmail,
          userPhone: updatedOrder.userPhone,
          couponCode: updatedOrder.couponCode,
          amount: updatedOrder.totalPrice,
          gst: updatedOrder.gst,
          subtotal: updatedOrder.subTotal,
          couponAmount: updatedOrder.couponAmount,
          couponId: updatedOrder.couponId,
          //pay details
          paymentType: updatedOrder.paymentType,
          advancePayment: updatedOrder.advancePayment,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    if (updatedOrder && updatedUser && updatedPayment) {
      res.status(200).json({
        success: true,
        message: "Booking updated successfully",
        orderId: updatedOrder.orderId,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Failed to update booking or associated details",
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
