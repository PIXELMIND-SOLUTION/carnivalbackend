const express = require("express");
const roleRoutes = express.Router();

// controller
const rolecontroller = require("../../controller/admin/role.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_profileImg } = require("../../middleware/uploadImage");

// routes
roleRoutes.post(
  "/addrole",
  verifyAdminToken,
  upload_profileImg.none(),
  rolecontroller.addrole
);

roleRoutes.post(
  "/getAll",
  verifyAdminToken,
  upload_profileImg.none(),
  rolecontroller.getAllroles
);

roleRoutes.put(
  "/editrole/:id",
  verifyAdminToken,
  upload_profileImg.none(),
  rolecontroller.editrole
);

roleRoutes.delete(
  "/deleterole/:id",
  verifyAdminToken,
  upload_profileImg.none(),
  rolecontroller.deleterole
);

roleRoutes.post(
  "/getrole",
  verifyAdminToken,
  upload_profileImg.none(),
  rolecontroller.getRole
);

roleRoutes.post(
  "/getActiveRoles",
  verifyAdminToken,
  upload_profileImg.none(),
  rolecontroller.getAllActiveRoles
);
module.exports = roleRoutes;
