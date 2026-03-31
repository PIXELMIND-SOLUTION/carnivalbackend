const express = require("express");
const theatreRoutes = express.Router();

// controller
const Theatre = require("../../controller/admin/theatre.controler");

// middleware
const { verifyAdminToken } = require("../../middleware/verifyToken");
const { upload_theatreImg } = require("../../middleware/uploadImage");

// routes
// routes
// add theatre
theatreRoutes.post(
  "/addtheatre",
  verifyAdminToken,
  upload_theatreImg.fields([
    { name: "image", maxCount: 10 } // ✅ allow multiple images
    // { name: "video", maxCount: "1" }, ❌ removed video field
  ]),
  Theatre.addtheatre
);

//getall theatres
theatreRoutes.post(
  "/getalltheatre",
  upload_theatreImg.none(),
  Theatre.getAlltheatres
);


theatreRoutes.put(
  "/update/:theatreId",
  upload_theatreImg.fields([
    { name: "image", maxCount: 10 } // ✅ allow multiple images
    // { name: "video", maxCount: "1" }, ❌ removed video field
  ]),
  Theatre.updateTheatreAddress
);

// edit theatre
theatreRoutes.put(
  "/edittheatre/:id",
  verifyAdminToken,
  upload_theatreImg.fields([
    { name: "image", maxCount: 10 },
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
  //verifyAdminToken,
  upload_theatreImg.none(),
  Theatre.getthearebyid
);

module.exports = theatreRoutes;
