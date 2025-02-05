const express = require("express");
const departmentRoutes = express.Router();

// controller
const departmentcontroller = require("../../controller/admin/department.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_profileImg } = require("../../middleware/uploadImage");

// routes
departmentRoutes.post(
  "/adddepartment",
  verifyAdminToken,
  upload_profileImg.none(),
  departmentcontroller.adddepartment
);

departmentRoutes.post(
  "/getdepartments",
  verifyAdminToken,
  upload_profileImg.none(),
  departmentcontroller.getdepartments
);

departmentRoutes.put(
  "/editdepartment/:id",
  verifyAdminToken,
  upload_profileImg.none(),
  departmentcontroller.editdepartment
);

departmentRoutes.delete(
  "/deletedepartment/:id",
  verifyAdminToken,
  upload_profileImg.none(),
  departmentcontroller.deletedepartment
);

/*********** UPDATE ROLES AND PERMISSIONS ************/
departmentRoutes.put(
  "/editrolepermit/:id",
  verifyAdminToken,
  departmentcontroller.editRolePermit
);

module.exports = departmentRoutes;
