// importing models
const enquiryModel = require("../../model/enquiry");
const { DateTime } = require("luxon");
require("dotenv").config();
const nodemailer = require("nodemailer");
//const theatreModel = require("../../model/theatre");

// To read a ejs file || template engine
const fs = require("fs");
const path = require("path");
const ejs = require("ejs");
const axios = require("axios");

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

//EMAIL FUNCTIONALITY
exports.addenquiry = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    // Prepare data for the welcome email
    const emailData = {
      name: req.body.name,
      email: req.body.email,
      mobileNumber: req.body.mobileNumber,
      description: req.body.description,
      eventName: req.body.eventName,
    };

    // Read the welcome email template
    const template = fs.readFileSync(
      path.join(__dirname, "../../views/enquiryEmail.ejs"),
      "utf8"
    );

    // EMAL TRANSPORTER
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_FROM,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    let mailOptions = {
      from: process.env.EMAIL_FROM,
      // to: "shivaprasad.digitalraiz@gmail.com",

      to: "carnivalcastle02@gmail.com",

      // cc: [
      //   // "saisateeshpatnala@gmail.com",
      //   // "balakrishnab@digitalraiz.com",
      //   // "manikiran.digitalraiz@gmail.com",
      //   //"carnivalcastle02@gmail.com",
      // ],
      subject: "GET In Touch",
      html: ejs.render(template, emailData),
    };

    // Save the email document to the database
    const newData = new enquiryModel({
      name: emailData.name,
      email: emailData.email,
      mobileNumber: emailData.mobileNumber,
      description: emailData.description,
      eventName: emailData.eventName,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });
    await newData.save();

    transporter.sendMail(mailOptions, function (error, success) {
      if (error) {
        console.log(error);
      }
      if (success) {
        console.log("email sent successfully");
      }
    });

    res.status(200).json({
      success: true,
      message:
        "Your details are submitted successfully our team will get back to you",
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// add enquiry
// exports.addenquiry = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const enquiryObj = new enquiryModel({
//       // theatreId: req.body.theatreId,
//       // theatreName: theatre ? theatre.name : "",
//       name: req.body.name,
//       email: req.body.email,
//       mobileNumber: req.body.mobileNumber,
//       description: req.body.description,
//       eventName: req.body.eventName,
//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     });

//     const saveEnquiry = await enquiryObj.save();
//     if (saveEnquiry) {
//       res.status(200).json({
//         success: true,
//         message: "Thank you for your enquiry! We will get back to you shortly.",
//       });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

// getall enquirys  || Api for admin
exports.getallenquiries = async function (req, res) {
  try {
    let condition = {};
    if (req.query.searchQuery) {
      let regex = new RegExp(req.query.searchQuery, "i");
      condition = {
        $or: [{ name: regex }, { email: regex }, { mobileNumber: regex }],
      };
    }

    const enquiries = await enquiryModel
      .find(condition)
      .sort({ logCreatedDate: -1 });
    if (enquiries) {
      return res.status(200).json({
        success: true,
        message: "Enquiries have been retrived successfully",
        enquiries: enquiries,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete enquiry || Api for admin
exports.deleteenquiry = async function (req, res) {
  try {
    const enquiry = await enquiryModel.findByIdAndDelete({
      _id: req.params.id,
    });

    if (enquiry) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: true, message: " Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
