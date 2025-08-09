const express = require("express");
const webRoute = express.Router();

// verifytoken
const { verifyAdminToken } = require("../../middleware/verifyToken");

// importing routes
const enquiryRoutes = require("./enquiry.routes");
const bookingRoutes = require("./booking.routes");
const cartRoutes = require("./cart.routes");
const leadsRoutes = require("./leads.routes");

/******************* auth Api ***************/
webRoute.use("/enquiry", enquiryRoutes);
webRoute.use("/booking", bookingRoutes);
webRoute.use("/cart", cartRoutes);
webRoute.use("/leads", leadsRoutes);

// single doc apis
const webController = require("../../controller/web/web.controller");
const theatreController = require("../../controller/admin/theatre.controler");
const galleryController = require("../../controller/admin/gallery.controller");
const policyController = require("../../controller/admin/policies.controller");
const aboutusController = require("../../controller/admin/aboutus.controller");
const occasionController = require("../../controller/admin/occassion.controller");
const productController = require("../../controller/admin/product.controller");
const planscontroller = require("../../controller/admin/plan.controller");
const slotsController = require("../../controller/admin/slots.controller");
const aboutusFeatureController = require("../../controller/admin/aboutusFeature.controller");
const contactusController = require("../../controller/admin/contactus.controller");
const categoryController = require("../../controller/admin/category.controller");
const allmodulesController = require("../../controller/web/web.controller");
const couponController = require("../../controller/admin/coupon.controller");
const chargescontroller = require("../../controller/admin/charges.controller");
const webproductController = require("../../controller/web/product.controller");
//-------------------------------------- new -------------------------------------//
const newchangesController = require("../../controller/web/newchanges.controller");

//single doc routes
//get all modules
webRoute.post("/getallmodules", webController.getallmodules);

// theatres
//21st
//webRoute.post("/getalltheatres", webController.getAlltheatres);

//new 03-09-2024
webRoute.post("/getalltheatres/forweb", webController.getAlltheatresnew);

// gallery
webRoute.post("/getallgallerys", galleryController.getAllgallerys);

// policies
webRoute.post("/getpolicies", policyController.getPolicies);

// aboutus
webRoute.post("/getaboutus", aboutusController.getaboutus);

// occasions
webRoute.post("/getoccassions", occasionController.getAlloccasions);

// aboutus features
webRoute.post("/getaboutusfeatures", aboutusFeatureController.getallfeatures);

// contactus
webRoute.post("/getcontactus", contactusController.getcontactus);

// categorys
webRoute.post("/getcategories", categoryController.getAllcategorys);

/*****************************  get by id's single views ******************************************/
/***************************************************************************************************/
// get theatre by id
webRoute.post("/gettheatrebyid", theatreController.getthearebyid);

// get occasiion by id
webRoute.post("/getoccasionbyid", occasionController.getoccasionbyid);

//get products by passing the category id
webRoute.post("/getcategorybyid/products", productController.getPRODUCTBYID);

//get planbyid
webRoute.post("/getplanbyid", planscontroller.getplanbyid);

// get slotbyid
webRoute.post("/getslotbyid", slotsController.getslotbyid);

//-------------------- OTHER ------------------------------//
//get slot details by id
webRoute.post("/getslotdetailsbyid", allmodulesController.GETSLOTDETIALSBYID);

//GET PLANS AND PRODUCTS BY PASSING THE OCCASION ID
webRoute.post(
  "/getoccasiondetailsbyid",
  allmodulesController.getPlansByOccasionId
);

//BY PASSING THE CATEGORYID AND GETTING THE PLAN PRODUCTS ASSOCIATED TO THAT CATEGORYID AND ALL THE PRODUCTS
// THAT BELONG TO THAT CATEGORYID
webRoute.post(
  "/getcategorydetailsbyid",
  allmodulesController.getproductsANDAAaddonproducts
);

//BY PASSING THE PLANID AND GETTING THE PLAN PRODUCTS ASSOCIATED TO THAT PLANID AND ALL THE PRODUCTS
// THAT BELONG TO THAT PLANID
webRoute.post("/getplansbyid", allmodulesController.getProductsByPlanId);

//get the slots by passing the theareID
webRoute.post("/slots/gettheatreidbyslots", webController.gettheatreidbyslots);

//get the slots by passing the date
//21st
//webRoute.post("/slots/bydate", webController.getSlotsByDate);

// coupon : checkstatus Api
webRoute.post("/couponcheckstatusapi", couponController.checkstatusApi);

// get charges api
webRoute.post("/getcharges", chargescontroller.getCharges);

//get all categories with the products
webRoute.post(
  "/getallcategoriesandproducts",
  webController.getAllcategorysandproductss
);

//get the thatre slots by only date
webRoute.post("/getslotsbydate", webController.getSlotsByOnlyDate);

//get the thatre slots by only date
webRoute.post("/getallproducts", webproductController.getAllproducts);

//categories || cakes
webRoute.post("/category/getcakes", webproductController.getcatproducts);

//---------------------------- new changes as per new flow new apis ---------------------------------------//
webRoute.post(
  "/getalladdonproducts",
  newchangesController.getaddonsproductsforweb
);

webRoute.post(
  "/foodcategorywiseproducts",
  webproductController.getfoodcategorywiseproudtcs
);

//------------------------------ 21thsep ----------------------------------//
//getall theatres and get slotbydate with theatreid

//webRoute.post("/slots/bydate", webController.getSlotsByDate);
webRoute.post("/slots/bydate", webController.getslotbydate21stsep);

// theatres
//webRoute.post("/getalltheatres", webController.getAlltheatres);
webRoute.post("/getalltheatres", webController.getAlltheatres);

//23rd
webRoute.post("/bookings/getallbookings", webproductController.getallbookings);

webRoute.put(
  "/booking/updatetransactionstatus/:id",
  webController.updatetransacrionstatusinthebooking
);


webRoute.put(
  "/booking/updatetransactionstatus/:id",
  webController.updatetransacrionstatusinthebookingForRazorPay
);


//Checkstatus api
webRoute.post("/checkstatusapi", webController.checkstatusApi);

//to unselect the products
webRoute.post("/unselectproducts", webproductController.unselectproducts);

module.exports = webRoute;
