const express = require("express");
const theatreRoutes = express.Router();

// controller
const Theatre = require("../../controller/admin/theatre.controler");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_theatreImg } = require("../../middleware/uploadImage");

// routes
// add theatre
theatreRoutes.post(
  "/addtheatre",
  verifyAdminToken,
  upload_theatreImg.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: "1" },
  ]),
  Theatre.addtheatre
);

//getall theatres
theatreRoutes.post(
  "/getalltheatre",
  verifyAdminToken,
  upload_theatreImg.none(),
  Theatre.getAlltheatres
);

// edit theatre
theatreRoutes.put(
  "/edittheatre/:id",
  verifyAdminToken,
  upload_theatreImg.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  Theatre.edittheatre
);

// delete theatre
theatreRoutes.delete(
  "/deletetheatre/:id",
  verifyAdminToken,
  upload_theatreImg.none(),
  Theatre.delettheatre
);

//GET theatre BYID
theatreRoutes.post(
  "/gettheatrebyid",
  verifyAdminToken,
  upload_theatreImg.none(),
  Theatre.getthearebyid
);

module.exports = theatreRoutes;
