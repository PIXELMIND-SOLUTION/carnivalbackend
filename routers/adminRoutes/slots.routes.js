const express = require("express");
const slotRoutes = express.Router();

// controller
const Slotcontroller = require("../../controller/admin/slots.controller");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");

// routes
slotRoutes.post("/addslot", verifyAdminToken, Slotcontroller.addSlots);

// getall
slotRoutes.post(
  "/getallslots",
  verifyAdminToken,
  Slotcontroller.getAlltheslots
);

//edit slot
slotRoutes.put("/editslot/:id", verifyAdminToken, Slotcontroller.editslot);

// delete slot
slotRoutes.delete(
  "/deleteslot/:id",
  verifyAdminToken,
  Slotcontroller.deleteslot
);

// updating the slots
slotRoutes.put(
  "/updateslot",
  verifyAdminToken,
  Slotcontroller.UPDATINGTHESLOTS
);

//update status active and inactive
// updating the slots
// slotRoutes.put(
//   "/updatestatus/:id",
//   verifyAdminToken,
//   Slotcontroller.upatestatusactiveandinactive
// );
slotRoutes.put(
  "/updateslotisactive",
  verifyAdminToken,
  Slotcontroller.upatestatusactiveandinactive
);

module.exports = slotRoutes;
