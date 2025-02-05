const express = require("express");
const chargesRoutes = express.Router();

// controller
const chargescontroller = require("../../controller/admin/charges.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// chargesRoutes
// get
chargesRoutes.post(
  "/getcharges",
  verifyAdminToken,
  chargescontroller.getCharges
);

// update
chargesRoutes.put(
  "/updatetransactioncharges",
  verifyAdminToken,
  chargescontroller.updatechargestransaction
);

// update
chargesRoutes.put(
  "/updatefoodgst",
  verifyAdminToken,
  chargescontroller.updatefoodgst
);

// update
chargesRoutes.put(
  "/updatetheatregst",
  verifyAdminToken,
  chargescontroller.updatetheatregst
);

//update all gsts
chargesRoutes.put(
  "/updateallgsts",
  verifyAdminToken,
  chargescontroller.updateallgsts
);
module.exports = chargesRoutes;
