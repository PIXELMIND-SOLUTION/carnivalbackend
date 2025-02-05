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
  verifyAdminToken,
  adminDashboardController.getallbookings
);

//getbookingbyid
adminRoute.post(
  "/booking/getbookingbyid",
  verifyAdminToken,
  adminDashboardController.getbookingbyid
);
adminRoute.post(
  "/booking/get-bookingbyid",
  adminDashboardController.getbookingbyid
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
  verifyAdminToken,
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

//completd bookings
adminRoute.post(
  "/getallcompletedbookings",
  verifyAdminToken,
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
  verifyAdminToken,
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
  verifyAdminToken,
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
  verifyAdminToken,
  bookingconfirmedController.getallconfirmedbookingsforadmin
);

adminRoute.put(
  "/slotblock/byonlydate",
  verifyAdminToken,
  bookingconfirmedController.edittheatreslottimingsbydate
);

module.exports = adminRoute;
