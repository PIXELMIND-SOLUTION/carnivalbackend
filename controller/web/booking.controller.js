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
//var store = require("store");
var axios = require("axios");
const ejs = require("ejs");
const fs = require("fs");
const path = require("path");
//var sha256 = require("sha256");
//var uniqid = require("uniqid");
const { generateInvoice } = require("../../controller/web/invoice.controller");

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

    const planId = req.body.planId || null;
    /*  const plan = await planModel.findOne(
      { _id: req.body.planId },

      { name: 1, price: 1, offerPrice: 1 }
    );
    */
    // const planId = req.body.planId || null;

    let plan = null;
    if (planId != "null" && planId) {
      // Only query the database if planId is not null
      plan = await planModel.findOne(
        { _id: planId },
        { name: 1, price: 1, offerPrice: 1 }
      );
    }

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

    // const planId =
    //   req.body.planId && req.body.planId.trim() !== "" ? req.body.planId : null;

    // Create booking object
    const bookingObj = new bookingModel({
      date: req.body.date,
      time: req.body.time,
      orderId,
      planId:
        req.body.planId != "null" && req.body.planId ? req.body.planId : null,
      // plandId: planId,
      planName: plan ? plan.name : "",
      // planOfferPrice: planPrice,
      // planOfferPrice: req.body.planOfferPrice,
      planOfferPrice: plan ? plan.offerPrice : 0,
      theatrePrice: req.body.theatrePrice,
      theatreId: req.body.theatreId,
      theatreName: theatre ? theatre.name : "",
      //theatrePrice: theatre.offerPrice,
      occasionId: req.body.occasionId,
      occasionName: occasion ? occasion.name : "",
      slotId: req.body.slotId,
      date: req.body.date,
      time: req.body.time,
      personName: req.body.personName,
      //pay
      paymentType: req.body.paymentType,
      advancePayment: req.body.advancePayment,
      remainingAmount: req.body.remainingAmount,
      products,
      userName: req.body.userName,
      userEmail: req.body.userEmail,
      userPhone: req.body.userPhone,
      age: req.body.age,
      couponId: req.body.couponId || null,
      couponCode: coupon ? coupon.couponCode : "",
      //couponAmount: coupon ? coupon.amount : 0,

      couponAmount: req.body.couponAmount,
      decoration: req.body.decoration,
      gst: req.body.gst,
      noOfPersons: req.body.noOfPersons,
      type: req.body.type,
      status: req.body.status,
      extraPersonPrice: req.body.extraPersonPrice,
      subTotal: req.body.subTotal,
      productTotalPrice: req.body.productTotalPrice,
      totalPrice: req.body.totalPrice,
      //new keys
      userAge: req.body.userAge,
      userNameforCake: req.body.userNameforCake,
      //
      theatrePrice: theatre ? theatre.offerPrice : 0,
      occasionPrice: occasion ? occasion.price : 0,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveOrder = await bookingObj.save();

    // Store user details
    const userObj = new userModel({
      name: req.body.userName,
      email: req.body.userEmail,
      phone: req.body.userPhone,
      bookingId: saveOrder._id,
      orderId: saveOrder.orderId,
      userId: req.body.userId,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });
    const saveUser = await userObj.save();

    // Save payment details
    if (saveOrder) {
      const paymentObj = new paymentModel({
        bookingId: saveOrder._id,
        orderId: saveOrder.orderId,
        amount: totalPrice,
        transactionId: req.body.transactionId,
        transactionStatus: req.body.transactionStatus,
        userName: saveOrder.userName,
        userEmail: saveOrder.userEmail,
        userPhone: saveOrder.userPhone,
        couponCode: saveOrder.couponCode,
        amount: saveOrder.totalPrice,
        gst: saveOrder.gst,
        subtotal: saveOrder.subTotal,
        //
        couponId: saveOrder.couponId,
        couponAmount: saveOrder.couponAmount,
        //payments
        paymentType: saveOrder.paymentType,
        advancePayment: saveOrder.advancePayment,
        remainingAmount: saveOrder.remainingAmount,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });

      const savePayment = await paymentObj.save();

      const invoiceNo = `IN${DateTime.now().toMillis()}`;

      const saveInvoice = {
        invoiceNumber: invoiceNo,
        // Date: logDate.slice(0, 10),
        Date: logDate.slice(0, 10),

        date: saveOrder.date,
        time: saveOrder.time,
        orderId: saveOrder.orderId,
        occasionName: saveOrder.occasionName,
        theatreName: saveOrder.theatreName,
        gst: saveOrder.gst,
        subTotal: saveOrder.subTotal,
        totalPrice: saveOrder.totalPrice,
        userName: saveOrder.userName,
        userEmail: saveOrder.userEmail,
        userPhone: saveOrder.userPhone,
        advancePayment: saveOrder.advancePayment,
        remainingAmount: saveOrder.remainingAmount,

        couponAmount: saveOrder.couponAmount,

        theatrePrice: saveOrder.theatrePrice,
        occasionPrice: saveOrder.occasionPrice,
        // paymentType: saveOrder.paymentType,
        // type: saveOrder.type,
        // personName: saveOrder.personName,
        orders: saveOrder,
      };
      const r = await generateInvoice(saveInvoice, req, saveOrder._id);
      console.log(r, "rrrrrrrrrrrrrrrrrr");

      //------------------------- START EMAIL FUNCTIONALIY ----- FOR USER ---------------------//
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
        // to: saveOrder.userEmail,
        to: "shivaprasad.digitalraiz@gmail.com",
        subject: `Your Invoice: ${invoiceNo}`,
        html: ejs.render(template, emailData),
        attachments: [
          {
            filename: `${invoiceNo}.pdf`, // Name of the attachment file
            path: r, // Path to the file on the server
            contentType: "application/pdf", // MIME type of the file
          },
          // You can add more attachments here if needed
        ],
      };

      transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
          console.log("Error sending email:", error);
        } else {
          console.log("Email sent successfully:", info.response);
        }
      });

      //------------------------- END EMAIL FUNCTIONALIY -----------------------------//
      if (savePayment) {
        res.status(200).json({
          success: true,
          message: "Booking created successfully",
          orderId: saveOrder.orderId,
        });
      } else {
        res.status(400).json({
          success: false,
          message: "Failed to create payment details",
        });
      }
    } else {
      res.status(400).json({
        success: false,
        message: "Failed to create booking",
      });
    }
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
      // planOfferPrice: req.body.planOfferPrice,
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
          remainingAmount: updatedOrder.remainingAmount,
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

//check status api for phonepay process
exports.checkstatusApi = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    if (
      req.body.code === "PAYMENT_SUCCESS" &&
      req.body.merchantId &&
      req.body.transactionId &&
      req.body.providerReferenceId
    ) {
      //b3440f59-a2db-4daf-af7e-b1de9596ac75 phonepay client
      if (req.body.transactionId) {
        //+++++++++++++++++++++++++++++++++++++++++++++++++++++
        let saltKey = "b3440f59-a2db-4daf-af7e-b1de9596ac75";
        let saltIndex = 1;
        //++++++++++++++++++++++++++++++++++++++++++++++++++++++
        let surl =
          "https://api.phonepe.com/apis/hermes/pg/v1/transactionStatus/" +
          req.body.merchantId +
          "/" +
          req.body.transactionId;
        console.log(surl);
        //+++++++++++++++++++++++++++++++++++++++++++++++++++++
        let string =
          "/pg/v1/transactionStatus/" +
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
              console.log("success");

              const ts = await paymentModel.updateOne(
                { transactionId: req.body.transactionId },
                {
                  $set: {
                    transactionStatus: "completed",
                    paymentTransactionId: req.body.transactionId,
                    logModifiedDate: logDate,
                  },
                },
                { new: true }
              );

              const url = `http://193.203.160.181:5091/success`;
              return res.redirect(url);
            } else {
              const ts = await paymentModel.updateOne(
                { transactionId: req.body.transactionId },
                {
                  $set: {
                    transactionStatus: "cancelled",
                    logModifiedDate: logDate,
                  },
                },
                { new: true }
              );
              console.log("error1");
              const url = `http://193.203.160.181:5091/failure`;
              return res.redirect(url);
            }
          })
          .catch(async function (error) {
            const ts = await paymentModel.updateOne(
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
            //  res.transactionStatus(400).json({ page_respond_data: JSON.stringify(error) });
            const url = `http://193.203.160.181:5091/failure`;
            return res.redirect(url);
          });
      } else {
        console.log("error3");

        const ts = await paymentModel.updateOne(
          { transactionId: req.body.transactionId },
          {
            $set: {
              transactionStatus: "cancelled",
              logModifiedDate: logDate,
            },
          },
          { new: true }
        );

        // res.transactionStatus(400).json({ success: false, message: "Invalid Transaction Id" });
        const url = `http://193.203.160.181:5091/failure`;
        return res.redirect(url);
      }
    } else {
      const ts = await paymentModel.updateOne(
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
      const url = `http://193.203.160.181:5091/failure`;
      return res.redirect(url);
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
/*****************************************************************************************************
 * *********************************** BULK CODE WRITTEN ************************************
 */
