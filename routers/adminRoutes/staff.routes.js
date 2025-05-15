const express = require("express");
const staffRoutes = express.Router();

// controller
const staffcontroller = require("../../controller/admin/staff.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_staff } = require("../../middleware/uploadImage");

// routes
staffRoutes.post(
  "/addstaff",
  verifyAdminToken,
  upload_staff.single("profilepic"),
  staffcontroller.addstaff
);

staffRoutes.put(
  "/editstaff/:id",
  verifyAdminToken,
  upload_staff.single("profilepic"),
  staffcontroller.editdstaff
);

staffRoutes.post(
  "/getAllstaff",
  upload_staff.none(),
  staffcontroller.getAllstaff
);

staffRoutes.post(
  "/getAllstaffcount",
  upload_staff.none(),
  staffcontroller.getStaffCount
);

staffRoutes.delete(
  "/deletestaff/:id",
  verifyAdminToken,
  upload_staff.none(),
  staffcontroller.deletestaff
);

staffRoutes.post(
  "/getstaffbyid",
  verifyAdminToken,
  upload_staff.none(),
  staffcontroller.getstaffByid
);

staffRoutes.put(
  "/updatestatus/:id",
  verifyAdminToken,
  staffcontroller.updateStaffStatus
);

module.exports = staffRoutes;
