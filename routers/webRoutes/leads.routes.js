const express = require("express");
const leadsRoutes = express.Router();

// controller
const leadscontroller = require("../../controller/web/leads.controller");

// add leads
leadsRoutes.post("/addleads", leadscontroller.addleads);

module.exports = leadsRoutes;
