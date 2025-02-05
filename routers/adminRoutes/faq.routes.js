const express = require("express");
const faqRoutes = express.Router();

// controller
const faqcontroller = require("../../controller/admin/faq.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// routes
// add faq
faqRoutes.post("/addfaq", verifyAdminToken, faqcontroller.addfaq);

// getALL FAQS
faqRoutes.post("/getallfaqs", verifyAdminToken, faqcontroller.getAllfaqs);

// edit faq
faqRoutes.put("/editfaq/:id", verifyAdminToken, faqcontroller.editfaq);

// delete faq
faqRoutes.delete("/deletefaq/:id", verifyAdminToken, faqcontroller.deletefaq);

module.exports = faqRoutes;
