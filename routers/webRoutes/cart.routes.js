const express = require("express");
const cartRoutes = express.Router();

// controller
const cartcontroller = require("../../controller/web/cart.controller");

// add to cart
cartRoutes.post("/addtocart", cartcontroller.addtocart);

// get cart items based on userid
cartRoutes.post("/getcartitems/:userId", cartcontroller.cartitemsbasedonuserId);

// delete cart items based on userid
cartRoutes.delete("/deletecart", cartcontroller.deletitemfromcartproducts);

//generate unique userId
cartRoutes.post("/generateuniqueid", cartcontroller.generateuserId);

module.exports = cartRoutes;
