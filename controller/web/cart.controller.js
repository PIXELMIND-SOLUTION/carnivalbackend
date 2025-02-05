// importing models
const cartModel = require("../../model/cartitem");
const theatreModel = require("../../model/theatre");
const occasionModel = require("../../model/occasion");
const productModel = require("../../model/product");
const cartproductModel = require("../../model/cartproduct");
const { DateTime } = require("luxon");
const slotModel = require("../../model/slots");
const planModel = require("../../model/plan");

//
exports.addtocart = async function (req, res) {
  try {
    const { cartId, occasionId, theatreId, products } = req.body;
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch occasion details
    const occasion = await occasionModel.findOne(
      { _id: occasionId },
      { name: 1 }
    );

    // Fetch theatre details
    const theatre = await theatreModel.findOne({ _id: theatreId }, { name: 1 });

    // Fetch theatre details
    const plan = await planModel.findOne({ _id: req.body.planId }, { name: 1 });

    // Check if cart exists or create a new one
    let cart = await cartModel.findOne({ _id: cartId });

    if (!cart) {
      // // Generate new userId based on your logic
      // const count = await cartModel.countDocuments();
      // const data = await cartModel.findOne().sort({ _id: -1 });
      // const bookingNum =
      //   count > 0 ? (parseInt(data.userId.substring(8)) || 0) + 1 : 1;
      // const userId = "CRNLUSER" + String(bookingNum).padStart(5, "0");

      cart = new cartModel({
        userId: req.body.userId,
        planId: req.body.planId,
        planName: plan ? plan.name : "",
        occasionId,
        occasionName: occasion ? occasion.name : "",
        theatreId,
        theatreName: theatre ? theatre.name : "",
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });

      await cart.save(); // Save the cart
    }

    // Save each product in the cart as a separate document
    const productPromises = products.map(async (productId) => {
      const productDetails = await productModel.findOne({ _id: productId });

      if (!productDetails) {
        console.log(`Product not found for ID: ${productId}`);
        return null; // Handle product not found scenario
      }

      const cartProduct = new cartproductModel({
        userId: cart.userId,
        cartId: cart._id,
        planId: cart.planId,
        planName: cart.planName,
        occasionId,
        occasionName: occasion ? occasion.name : "",
        theatreId,
        theatreName: theatre ? theatre.name : "",
        productId,
        productName: productDetails.name,
        productPrice: productDetails.price,
        productQuantity: productDetails.quantity,
        logCreatedDate: logDate,
        logModifiedDate: logDate,
      });

      return await cartProduct.save(); // Save the cart product
    });

    // Execute all product save promises
    const savedProducts = await Promise.all(productPromises);

    // Check if all products were saved successfully
    const allProductsSaved = savedProducts.every((product) => product !== null);

    if (allProductsSaved) {
      res.status(200).json({
        success: true,
        message: "Products have been added to the cart",
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Failed to add products to cart",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//get cart itmes
exports.cartitemsbasedonuserId = async function (req, res) {
  try {
    const { userId } = req.params;

    const cartItems = await cartproductModel.find({ userId });
    //.populate("productId");

    // Example of handling the retrieved cart items
    console.log("Cart Items:");
    console.log(cartItems);

    return res.status(200).json({
      success: true,
      message: "Data retrived successfully",
      cartItems,
    });
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

// DELETE PRODUCT FROM CART PRODUCT MODEL
exports.deletitemfromcartproducts = async function (req, res) {
  try {
    const { userId, id } = req.body; // Extract userId and itemId from request parameters

    // Check if the item exists and belongs to the user
    const cartItem = await cartproductModel.findOne({ _id: id, userId });
    if (!cartItem) {
      return res
        .status(404)
        .json({ success: false, message: "Cart item not found" });
    }

    // Delete the item
    await cartproductModel.findOneAndDelete({ _id: id });

    return res
      .status(200)
      .json({ success: true, message: "Cart item deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//------------------------------------------------------------------------------------//
// Function to generate a unique ID
function generateUniqueId() {
  const timestamp = Date.now().toString(36); // Convert current timestamp to base-36 string
  const randomChars = Math.random().toString(36).substr(2, 5); // Generate random characters (remove '0.' and take first 5)

  return `${timestamp}${randomChars}`.toUpperCase(); // Combine timestamp and random characters
}

//generate userid
exports.generateuserId = async function (req, res) {
  try {
    const userId = generateUniqueId();

    return res.status(200).json({
      success: true,
      message: "Userid generated successfully",
      userId,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
