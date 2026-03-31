const express = require("express");
const bookingRoutes = express.Router();

//middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// controller
const bookingcontroller = require("../../controller/web/booking.controller");

//
const newbookingController = require("../../controller/web/booking2.controller");

//
const webController = require("../../controller/web/web.controller")

// add enquiry
bookingRoutes.post("/addbooking", bookingcontroller.addbooking);

//update bookig
bookingRoutes.put("/updatebooking/:id", bookingcontroller.updateBooking);

//check status api for phonepay api
// bookingRoutes.post("/checkstatusApi", bookingcontroller.checkstatusApi);


bookingRoutes.post("/checkstatusApi", webController.checkstatusApi);

//-------------------------- new functionality -----------------------------------//

//add booking
bookingRoutes.post("/new/addbooking", newbookingController.addbooking);

//date:01-10-2024
bookingRoutes.post(
  "/newadmin/addbooking", 
  verifyAdminToken,
  newbookingController.addbooking
);

//update for occassions
bookingRoutes.post(
  "/new/updateocasion",
  newbookingController.updatebookingforoccasion
);

//update cakses
bookingRoutes.post("/new/updatecakes", newbookingController.updatebookingcakes);

//update addons
bookingRoutes.post(
  "/new/updateaddons",
  newbookingController.updatebookingforaddons
);

//update payemnt for booking
bookingRoutes.post(
  "/new/updatebookingforPayment",
  newbookingController.updatebookingforPayment
);



//update payemnt for booking
bookingRoutes.post(
  "/new/updatebookingforPaymentforrazorpay",
  newbookingController.updatebookingforPaymentRazorPay
);


bookingRoutes.post('/new/completeRazorpayPayment', newbookingController.completeRazorpayPayment);
bookingRoutes.post('/new/checkPaymentStatus', newbookingController.checkPaymentStatus);

//update plan if in case it is combo
bookingRoutes.post(
  "/new/updatecombo",
  newbookingController.updatebookingforcombo
);


bookingRoutes.get(
  "/myreffrals/:userId",
  newbookingController.getReferralByUserId
);

bookingRoutes.get(
  "/rewards/:userId",
  newbookingController.getAllMyRewards
);

bookingRoutes.get(
  "/getuserwallet/:phone",
  newbookingController.getWalletAndBookingsByPhone
);

bookingRoutes.post(
  '/redeemwalletpoints',
  newbookingController.redeemWalletCoins
);


module.exports = bookingRoutes;
