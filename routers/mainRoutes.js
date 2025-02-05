const adminRoute = require("./adminRoutes/adminMainRoute");
const webRoute = require("./webRoutes/webMainRoute");

const mainRoute = require("express").Router();

// admin panel to other management
mainRoute.use("/admin", adminRoute);

// web panel to other management
mainRoute.use("/web", webRoute);

module.exports = mainRoute;
