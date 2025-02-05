const express = require("express");
const enquiryRoutes = express.Router();

// controller
const enquirycontroller = require("../../controller/web/enquiry.controller");

// add enquiry
enquiryRoutes.post("/addenquiry", enquirycontroller.addenquiry);

module.exports = enquiryRoutes;
