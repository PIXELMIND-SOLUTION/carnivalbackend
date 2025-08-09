const express = require("express");
const adminRoute = express.Router();

const { verifyAdminToken } = require("../../middleware/verifyToken");

// importing routes
const adminRoutes = require("./auth.routes");
const policiesRoutes = require("./policeis.routes");
const faqRoutes = require("./faq.routes");
const contactusRoutes = require("./contactus.routes");
const aboutusRoutes = require("./aboutus.routes");
const galleryRoutes = require("./gallery.routes");
const testimonialRoutes = require("./testimonial.routes");
const serviceRoutes = require("./services.routes");
const aboutusFeatureRoutes = require("./aboutusFeatures.routes");
const couponRoutes = require("./coupon.routes");
const homesliderRoutes = require("./homeSlider.routes");
const plansRoutes = require("./plan.routes");
const occasionRoutes = require("./occasion.routes");
const theatreRoutes = require("./theatre.routes");
const addressRoutes = require("./address.routes")
const slotRoutes = require("./slots.routes");
const cakeRoutes = require("./cake.routes");
const addonRoutes = require("./addon.routes");
const howtojoinRoutes = require("./howtojoin.routes");
const highlightRoutes = require("./highlight.routes");
const latestinfoRoutes = require("./latestinfo.routes");
const categoryRoutes = require("./category.routes");
const productRoutes = require("./product.routes");
const departmentRoutes = require("./department.routes");
const roleRoutes = require("./role.routes");
const staffRoutes = require("./staff.routes");
const foodcategoryRoutes = require("./foodcategory.routes");
const foodproductRoutes = require("./foodproduct.routes");
const stockadminRoutes = require("./stockadmin.routes");
const popupRoutes = require("./popups.routes");
const orderAdminRoutes = require("./orderAdmin.routes");
const chargesRoutes = require("./charges.routes");
const offerRoutes = require("./offers.routes");
const newbookingAdminRoutes = require("./book26thAdmin.routes");

/*********************Auth API*********************/
adminRoute.use("/auth", adminRoutes);

adminRoute.use("/policy", policiesRoutes);

adminRoute.use("/faq", faqRoutes);

adminRoute.use("/contactus", contactusRoutes);

adminRoute.use("/aboutus", aboutusRoutes);

adminRoute.use("/gallery", galleryRoutes);

adminRoute.use("/testimonial", testimonialRoutes);

adminRoute.use("/service", serviceRoutes);

adminRoute.use("/aboutusfeature", aboutusFeatureRoutes);

adminRoute.use("/coupon", couponRoutes);

adminRoute.use("/homeslider", homesliderRoutes);

adminRoute.use("/plan", plansRoutes);

adminRoute.use("/occasion", occasionRoutes);

adminRoute.use("/theatre", theatreRoutes);

adminRoute.use("/address", addressRoutes);

adminRoute.use("/slot", slotRoutes);

adminRoute.use("/cake", cakeRoutes);

adminRoute.use("/addon", addonRoutes);

adminRoute.use("/howtojoin", howtojoinRoutes);

adminRoute.use("/hightlight", highlightRoutes);

adminRoute.use("/latestinfo", latestinfoRoutes);

adminRoute.use("/category", categoryRoutes);

adminRoute.use("/product", productRoutes);

adminRoute.use("/department", departmentRoutes);

adminRoute.use("/role", roleRoutes);

adminRoute.use("/staff", staffRoutes);

adminRoute.use("/foodcategory", foodcategoryRoutes);

adminRoute.use("/foodproduct", foodproductRoutes);

adminRoute.use("/stock", stockadminRoutes);

adminRoute.use("/popup", popupRoutes);

adminRoute.use("/orderadmin", orderAdminRoutes);

adminRoute.use("/charges", chargesRoutes);

adminRoute.use("/offers", offerRoutes);

adminRoute.use("/booking", newbookingAdminRoutes);

// single route doc apis controller
const webEnquiryController = require("../../controller/web/enquiry.controller");
const adminDashboardController = require("../../controller/admin/dashbaord.controller");
const adminBookingController = require("../../controller/admin/adminbooking.controller");
const webleadscontroller = require("../../controller/web/leads.controller");
const extrapersonsController = require("../../controller/admin/extrapersons.controller");
const bookingconfirmedController = require("../../controller/admin/confirmbooking.controller");

// routes  small or single
// enquiries
adminRoute.post("/enquiry/getall", webEnquiryController.getallenquiries);

adminRoute.delete(
  "/enquiry/deleteenquiry/:id",
  webEnquiryController.deleteenquiry
);

//dashbaord
adminRoute.post(
  "/dashbaord",
  verifyAdminToken,
  adminDashboardController.getdashboard
);

//get all bookings
adminRoute.post(
  "/booking/getallbookings",
  adminDashboardController.getallbookings
);


//get all bookings
adminRoute.post(
  "/booking/todayallbookings",
  adminDashboardController.getTodaysBookings
);



//get all pending booking count
adminRoute.post(
  "/booking/getallpendingbookings",
  adminDashboardController.getPendingBookingsCount
);


//get all pending booking count
adminRoute.post(
  "/booking/getallconfirmedbookings",
  adminDashboardController.getConfirmedBookingsCount
);


//get all cancelled booking count
adminRoute.post(
  "/booking/getallcancelledbookings",
  adminDashboardController.getallcancelledbookingsCount
);


//get all completed booking count
adminRoute.post(
  "/booking/getallcompletedbookingscount",
  adminDashboardController.getallcompletedbookingsCount
);


//get all completed booking count
adminRoute.post(
  "/booking/addquery",
  adminDashboardController.addQuery
);



//get all bookings
adminRoute.post(
  "/booking/getmostbookedtheatre",
  adminDashboardController.getMostBookedTheatre
);


//get all bookings
adminRoute.post(
  "/booking/getmostdemandedcakes",
  adminDashboardController.getMostDemandedCakes
);

//get all bookings
adminRoute.post(
  "/booking/getallbookingsbydate",
  adminDashboardController.getBookingsByDate
);

//get all bookings
adminRoute.post(
  "/booking/getsinglebooking/:bookingId",
  adminDashboardController.getsinglebooking
);

//getbookingbyid
adminRoute.post(
  "/booking/getbookingbyid",
  adminDashboardController.getbookingbyid
);
adminRoute.post(
  "/booking/get-bookingbyid",
  adminDashboardController.getbookingbyid
);

//getbookingbyid
adminRoute.delete(
  "/booking/removebooking",
  adminDashboardController.removeBooking
);

//cancell booking
adminRoute.put(
  "/booking/cancellbooking/:id",
  verifyAdminToken,
  adminDashboardController.cancellbooking
);

//getall payments
adminRoute.post(
  "/payments/getallpayments",
  adminDashboardController.getallpayments
);

//get gst
adminRoute.post("/getgst", verifyAdminToken, adminDashboardController.getgst);

//update booking status
adminRoute.put(
  "/booking/updatestatus/:id",
  verifyAdminToken,
  adminDashboardController.updatebookingstatus
);


//update booking status
adminRoute.put(
  "/booking/status/:bookingId",
  adminDashboardController.updateBookingStatuss
);

//get invoice by bookingId
adminRoute.post(
  "/booking/invoice/:bookingId",
  adminDashboardController.generateInvoice
);


//update booking timing
adminRoute.put(
  "/booking/updatetiming/:bookingId",
  adminDashboardController.updateTimeController
);


//update booking timing
adminRoute.put(
  "/booking/updatedate/:bookingId",
  adminDashboardController.updateBookingDateController
);

//update booking occasion
adminRoute.put(
  "/booking/updateoccasion/:bookingId",
  adminDashboardController.updateBookingOccasion
);

//update booking type
adminRoute.put(
  "/booking/updatetype/:bookingId",
  adminDashboardController.updateBookingType
);


//update booking theater
adminRoute.put(
  "/booking/updatetheater/:bookingId",
  adminDashboardController.updateBookingTheater
);

//update booking theater
adminRoute.put(
  "/booking/updatebookingproducts/:bookingId",
  adminDashboardController.updateBookingProducts
);







//completd bookings
adminRoute.post(
  "/getallcompletedbookings",
  adminDashboardController.getallcompletedbookings
);

//cancelled bookings
adminRoute.post(
  "/getallcancelledbookings",
  verifyAdminToken,
  adminDashboardController.getallcancelledbookings
);

//get all pending bookings
adminRoute.post(
  "/getallpendingbookings",
  verifyAdminToken,
  adminDashboardController.getallpendingbookings
);

//-------------------- Offline Booking ---------- Booking by admin -------------------------- //
adminRoute.post(
  "/booking/addbooking",
  adminBookingController.addbooking
);

adminRoute.put(
  "/booking/updatebooking/:id",
  verifyAdminToken,
  adminBookingController.updateBooking
);

//-------------------- staff booking ----------------------------------------//
adminRoute.post(
  "/booking/staffbookings",
  verifyAdminToken,
  adminBookingController.getStaffBookings
);

//---------------------- leads -------------------------------------//
adminRoute.post(
  "/leads/getall",
  verifyAdminToken,
  webleadscontroller.getallleads
);

adminRoute.delete(
  "/deletelead/:id",
  verifyAdminToken,
  webleadscontroller.deleteleads
);

//------------------- pending bookings adding extra persons and price ----------------//
// update the extraperson addon prices || nofperson * extrapersonprice = addOnPersonsPrice
adminRoute.put(
  "/booking/update",
  extrapersonsController.updatebookingforextrapersons
);

adminRoute.post(
  "/booking/getextaaddonpersonsandprices",
  verifyAdminToken,
  extrapersonsController.getalladdonpersonprices
);

adminRoute.put(
  "/booking/updatenotedescription/:id",
  verifyAdminToken,
  adminDashboardController.updatebookingnotedescription
);

adminRoute.post(
  "/booking/addonsproductsbycategoryanddate",
  verifyAdminToken,
  adminDashboardController.getalladdonsandprodutsbycategoryIdanddate
);

adminRoute.put(
  "/booking/updatetransactionstatus/:id",
  verifyAdminToken,
  adminDashboardController.updatetransacrionstatusinthebooking
);

//06-11-2024
adminRoute.post(
  "/booking/confirmedbookings",
  bookingconfirmedController.getallconfirmedbookingsforadmin
);

adminRoute.put(
  "/slotblock/byonlydate",
  verifyAdminToken,
  bookingconfirmedController.edittheatreslottimingsbydate
);

module.exports = adminRoute;
