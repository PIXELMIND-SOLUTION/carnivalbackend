//importing models
const productModel = require("../../model/product");
const categoryModel = require("../../model/category");
const foodcategoryModel = require("../../model/foodcategory");
const foodproductModel = require("../../model/foodProduct");
const bookingModel = require("../../model/booking");

//get all products for web
exports.getAllproducts = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }

    console.log(condition);
    const products = await productModel.find(condition).sort({
      logCreatedDate: -1,
    });
    if (products) {
      res.status(200).json({
        success: true,
        message: "Product's have been retrived successfully ",
        products: products,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Something went wrong" });
  }
};

//------------------ get cakes for categories and under those products -------------------------//
exports.getcatproducts = async function (req, res) {
  try {
    let condition = {
      "products.categoryName": new RegExp("^(cake|cakes)$", "i"),
    };
    console.log(condition);

    const categories = await categoryModel.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "categoryId",
          as: "products",
        },
      },
      {
        $unwind: {
          path: "$products",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: condition,
      },
      {
        $project: {
          _id: 1,
          name: 1,
          image: 1,
          //description: 1,
          //status: 1,
          logCreatedDate: 1,
          //logModifiedDate: 1,
          // product details

          categoryName: "$products.categoryName",
          productName: "$products.name",
          productImage: "$products.image",
          productPrice: "$products.price",
          productQunatity: "$products.quantity",
          productType: "$products.type",
          productcakeType: "$products.cakeType",
          //prodyctDescription: "$products.description",
          productcakePremiumOrNormal: "$product.cakePremiumOrNormal",
          productoccasionId: "$products.occasionId",
        },
      },
      { $sort: { logCreatedDate: -1 } },
    ]);

    console.log(categories);

    //-----------------------for premium and normal cakes-----------------------------------//
    const cakeType = req.body.cakeType || "";

    // //premiumCakes
    // const premiumCakes = await productModel
    //   .find({
    //     cakePremiumOrNormal: "premium",
    //     ...(cakeType && { cakeType: cakeType }),
    //   })
    //   .sort({ logCreatedDate: -1 });

    // //
    // const normalCakes = await productModel
    //   .find({
    //     cakePremiumOrNormal: "normal",
    //     ...(cakeType && { cakeType: cakeType }),
    //   })
    //   .sort({ logCreatedDate: -1 });

    const premiumCakes = await productModel
      .find({
        cakePremiumOrNormal: "premium",
        ...(cakeType && { cakeType: cakeType }),
      })
      .sort({ logCreatedDate: -1 });

    // Fetch normal cakes
    const normalCakes = await productModel
      .find({
        cakePremiumOrNormal: "normal",
        ...(cakeType && { cakeType: cakeType }),
      })
      .sort({ logCreatedDate: -1 });

    // Define the cakelengths array
    const cakelengths = [
      { value: "500" },
      { value: "1" },
      { value: "2" },
      { value: "3" },
    ];

    // Add cakelengths to each cake object in premiumCakes
    const premiumCakesWithLengths = premiumCakes.map((cake) => ({
      ...cake.toObject(), // Convert Mongoose document to plain object
      cakelengths: cakelengths, // Add cakelengths array
    }));

    // Add cakelengths to each cake object in normalCakes
    const normalCakesWithLengths = normalCakes.map((cake) => ({
      ...cake.toObject(), // Convert Mongoose document to plain object
      cakelengths: cakelengths, // Add cakelengths array
    }));

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      categories,
      // premiumCakes,
      // normalCakes,
      premiumCakes: premiumCakesWithLengths,
      normalCakes: normalCakesWithLengths,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

//---------------- FOOD SECTION VIEW TO DISPLAY THE CATEGORY WISE -----------------//
exports.getfoodcategorywiseproudtcs = async function (req, res) {
  try {
    const foodcategories = await foodcategoryModel.aggregate([
      {
        $lookup: {
          from: "foodproducts",
          localField: "_id",
          foreignField: "categoryId",
          as: "foodproducts",
        },
      },
      // {
      //   $unwind: {
      //     path: "$foodproducts",
      //     preserveNullAndEmptyArrays: true,
      //   },
      // },

      {
        $project: {
          _id: 1,
          name: 1,
          image: 1,
          logCreatedDate: 1,

          foodproducts: "$foodproducts",
        },
      },
      { $sort: { logCreatedDate: -1 } },
    ]);

    console.log(foodcategories);

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      foodcategories,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

//get bookings
exports.getallbookings = async function (req, res) {
  try {
    const bookingId = req.body.bookingId; // Get bookingId from request body

    // Fetch the booking by bookingId and return only products and _id
    const booking = await bookingModel.findOne({ _id: bookingId });

    // If no booking is found, return an empty object
    if (!booking) {
      return res.status(200).json({
        success: true,
        message: "No booking found",
        booking: [], // Return an empty object if not found
      });
    }

    // Return the booking details if found
    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      booking,
    });
  } catch (err) {
    // Log the error and return a failure response
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

//-----------------------------------------------------------------------------------------------//
//to unselect products
// exports.unselectproducts = async function (req, res) {
//   try {
//     // Extract bookingId and productIds from the request body
//     const { bookingId, productIds } = req.body;

//     // Validate that productIds is an array
//     if (!Array.isArray(productIds)) {
//       return res
//         .status(400)
//         .json({ success: false, message: "productIds must be an array" });
//     }

//     // Find the booking by ID
//     const booking = await bookingModel.findById(bookingId);

//     // Check if the booking exists
//     if (!booking) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Booking not found" });
//     }

//     // Filter out the products that have _id in productIds
//     const updatedProducts = booking.products.filter((product) => {
//       // Keep products whose _id is not in the productIds array
//       return !productIds.includes(product._id.toString()); // Convert to string for comparison
//     });

//     // Update the booking document with the new products array
//     const updatedBooking = await bookingModel.findByIdAndUpdate(
//       bookingId,
//       { $set: { products: updatedProducts } },
//       { new: true } // Return the updated document
//     );

//     // Check if the update was successful
//     if (updatedBooking) {
//       res.status(200).json({
//         success: true,
//         message: "Products unselected successfully",
//         updatedBooking,
//       });
//     } else {
//       res
//         .status(400)
//         .json({ success: false, message: "Failed to update booking" });
//     }
//   } catch (err) {
//     // Log the error and return a failure response
//     console.error(err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Something went wrong" });
//   }
// };

exports.unselectproducts = async function (req, res) {
  try {
    // Extract bookingId and productId from the request body
    const { bookingId, productId } = req.body;

    // Validate that productId is provided
    if (!productId) {
      return res
        .status(400)
        .json({ success: false, message: "productId is required" });
    }

    // Find the booking by ID
    const booking = await bookingModel.findById(bookingId);

    // Check if the booking exists
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Check if the booking has been cancelled
    if (booking.status === "cancelled") {
      return res.status(406).json({
        success: false,
        message: "Your booking has been cancelled due to expiry.",
      });
    }

    // Filter out the product that has the given productId
    const updatedProducts = booking.products.filter((product) => {
      // Keep products whose _id is not equal to the productId
      return product._id.toString() !== productId; // Convert to string for comparison
    });

    // Update the booking document with the new products array
    const updatedBooking = await bookingModel.findByIdAndUpdate(
      bookingId,
      { $set: { products: updatedProducts } },
      { new: true } // Return the updated document
    );

    // Check if the update was successful
    if (updatedBooking) {
      res.status(200).json({
        success: true,
        message: "Product unselected successfully",
        updatedBooking,
      });
    } else {
      res
        .status(400)
        .json({ success: false, message: "Failed to update booking" });
    }
  } catch (err) {
    // Log the error and return a failure response
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong" });
  }
};
