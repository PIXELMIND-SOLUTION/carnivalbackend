const express = require("express");
const serviceRoutes = express.Router();

// controller
const servicecontroller = require("../../controller/admin/services.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_serviceImg } = require("../../middleware/uploadImage");

// routes
// add service
serviceRoutes.post(
  "/addservice",
  verifyAdminToken,
  upload_serviceImg.single("image"),
  servicecontroller.addservice
);

// getALL serviceS
serviceRoutes.post(
  "/getallservices",
  verifyAdminToken,
  upload_serviceImg.none(),
  servicecontroller.getallservices
);

// edit service
serviceRoutes.put(
  "/editservice/:id",
  verifyAdminToken,
  upload_serviceImg.single("image"),
  servicecontroller.editservice
);

// delete service
serviceRoutes.delete(
  "/deleteservice/:id",
  verifyAdminToken,
  upload_serviceImg.none(),
  servicecontroller.deleteservice
);

//get servicebyid
serviceRoutes.post(
  "/getservicebyid",
  verifyAdminToken,
  upload_serviceImg.none(),
  servicecontroller.getservicebyid
);
module.exports = serviceRoutes;
