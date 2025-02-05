// importing models
const Stock = require("../../model/stock");
const foodcategoryModel = require("../../model/foodcategory");
const foodproductModel = require("../../model/foodProduct");
const { DateTime } = require("luxon");
const Admin = require("../../model/admin");
const mongoose = require("mongoose");

//add stock
// exports.addStock = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const admin = await Admin.findOne({ _id: req.userId }, { _id: 1, name: 1 });

//     // const data = req.body.data;

//     // const stock = await Promise.all(
//     //   data.map(async (stock) => {
//     //     const subCategory = await foodproductModel.findById(
//     //       stock.subCategoryId
//     //     );
//     //     return {
//     //       purchaseDate: req.body.purchaseDate,
//     //       categoryId: subCategory.categoryId,
//     //       description: subCategory.description,
//     //       subCategoryId: subCategory._id,
//     //       subCategoryName: subCategory.name,
//     //       categoryName: subCategory.categoryName,
//     //       image: subCategory.image,
//     //       quantity: stock.quantity,
//     //       tax: stock.tax,
//     //       purchaseAmount: stock.purchaseAmount,
//     //       price: stock.price,
//     //       toltalPrice: stock.toltalPrice, // corrected from toltalPrice to totalPrice
//     //       adminId: req.userId,
//     //       adminName: admin.name,
//     //       logCreatedDate: logDate,
//     //       logModifiedDate: logDate,
//     //     };
//     //   })
//     // );

//     //checking
//     // Get the current quantity of the subcategory

//     const subCategory = await foodproductModel.findOne(
//       { _id: req.body.subCategoryId },
//       { name: 1, image: 1, description: 1, categoryName: 1, categoryId: 1 }
//     );

//     const stock = {
//       categoryId: subCategory.categoryId,
//       description: subCategory.description,

//       subCategoryId: req.body.subCategoryId,
//       subCategoryName: subCategory.name,
//       categoryName: subCategory.categoryName,
//       image: subCategory.image,

//       price: req.body.price,
//       purchaseAmount: req.body.purchaseAmount,
//       purchaseDate: req.body.purchaseDate,
//       quantity: req.body.quantity,
//       tax: req.body.tax,
//       totalPrice: req.body.totalPrice,
//       adminId: req.userId,
//       adminName: admin.name,
//       finalQuantity: 0,

//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     };

//     const savedStock = await Stock.create(stock);

//     //const savedStock = await Stock.insertMany(stock);

//     // if (savedStock) {
//     //   res.status(200).json({
//     //     success: true,
//     //     message: "Successfully added",
//     //   });
//     // } else {
//     //   res.status(400).json({ success: false, message: "Bad request" });
//     // }
//     // testing 10-08-2024
//     if (savedStock) {
//       // Ensure quantity from request is a valid number
//       const quantityToAdd = parseFloat(req.body.quantity);
//       if (isNaN(quantityToAdd) || quantityToAdd <= 0) {
//         return res
//           .status(400)
//           .json({ success: false, message: "Invalid quantity" });
//       }

//       // Fetch the current quantity from the foodproductModel
//       const subCategory = await foodproductModel.findOne(
//         { _id: req.body.subCategoryId },
//         { quantity: 1 }
//       );

//       // Set a default quantity if subCategory.quantity is undefined or null
//       const currentQuantity = subCategory?.quantity || 0;

//       // Calculate the new quantity
//       const updatedQuantity = currentQuantity + quantityToAdd;

//       // Update the quantity in the foodproductModel for the subCategoryId
//       await foodproductModel.updateOne(
//         { _id: req.body.subCategoryId },
//         { $set: { quantity: updatedQuantity, logModifiedDate: logDate } }
//       );

//       res.status(200).json({
//         success: true,
//         message: "Successfully added stock and updated quantity",
//       });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({
//       success: false,
//       message: "Something went wrong",
//     });
//   }
// };

//checking 22-08-2024
exports.addStock = async function (req, res) {
  try {
    const { DateTime } = require('luxon'); // Ensure you have luxon installed
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Find the admin
    const admin = await Admin.findOne({ _id: req.userId }, { _id: 1, name: 1 });

    // Find the subCategory details
    const subCategory = await foodproductModel.findOne(
      { _id: req.body.subCategoryId },
      { name: 1, image: 1, description: 1, categoryName: 1, categoryId: 1 }
    );

    if (!subCategory) {
      return res.status(404).json({ success: false, message: "SubCategory not found" });
    }

    // Calculate the new cumulative quantity
    const newQuantity = parseFloat(req.body.quantity) || 0;

    // Find all stock entries with the given subCategoryId
    const allStockEntries = await Stock.find({ subCategoryId: req.body.subCategoryId });

    // Calculate the total final quantity for all existing stock entries
    const totalFinalQuantity = allStockEntries.reduce((total, entry) => total + (entry.finalQuantity || 0), 0);

    // Update all stock entries with the new cumulative quantity
    const updatedFinalQuantityForProduct = totalFinalQuantity + newQuantity;
    await Stock.updateMany(
      { subCategoryId: req.body.subCategoryId },
      {
        $set: {
          finalQuantity: updatedFinalQuantityForProduct,
          logModifiedDate: logDate,
        },
      }
    );

    // Create a new stock entry
    const stock = {
      categoryId: subCategory.categoryId,
      description: subCategory.description,
      subCategoryId: req.body.subCategoryId,
      subCategoryName: subCategory.name,
      categoryName: subCategory.categoryName,
      image: subCategory.image,
      price: req.body.price,
      purchaseAmount: req.body.purchaseAmount,
      purchaseDate: req.body.purchaseDate,
      quantity: newQuantity,
      tax: req.body.tax,
      totalPrice: req.body.totalPrice,
      adminId: req.userId,
      adminName: admin.name,
      finalQuantity: updatedFinalQuantityForProduct,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    };

    // Save the new stock entry
    const savedStock = await Stock.create(stock);

    if (savedStock) {
      res.status(200).json({
        success: true,
        message: "Successfully added stock and updated final quantity for product",
        data: savedStock,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
    });
  }
};


/************************************************************************************************/
//checking 21-08-2024
// exports.addStock = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const admin = await Admin.findOne({ _id: req.userId }, { _id: 1, name: 1 });

//     // Find the current subCategory details in the Stock collection
//     const lastStockEntry = await Stock.findOne(
//       { subCategoryId: req.body.subCategoryId },
//       { finalQuantity: 1 },
//       { sort: { logCreatedDate: -1 } } // Get the most recent entry
//     );

//     const subCategory = await foodproductModel.findOne(
//       { _id: req.body.subCategoryId },
//       { name: 1, image: 1, description: 1, categoryName: 1, categoryId: 1 }
//     );

//     // Calculate the new cumulative quantity
//     const currentFinalQuantity = lastStockEntry?.finalQuantity || 0;
//     const newQuantity = parseFloat(req.body.quantity) || 0;
//     const updatedFinalQuantityForProduct = currentFinalQuantity + newQuantity;

//     // Create a new stock entry
//     const stock = {
//       categoryId: subCategory.categoryId,
//       description: subCategory.description,

//       subCategoryId: req.body.subCategoryId,
//       subCategoryName: subCategory.name,
//       categoryName: subCategory.categoryName,
//       image: subCategory.image,

//       price: req.body.price,
//       purchaseAmount: req.body.purchaseAmount,
//       purchaseDate: req.body.purchaseDate,
//       quantity: newQuantity,
//       tax: req.body.tax,
//       totalPrice: req.body.totalPrice,
//       adminId: req.userId,
//       adminName: admin.name,
//       finalQuantity: updatedFinalQuantityForProduct, // Update with new cumulative quantity
//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     };

//     // Save the new stock entry
//     const savedStock = await Stock.create(stock);

//     if (savedStock) {
//       res.status(200).json({
//         success: true,
//         message:
//           "Successfully added stock and updated final quantity for product",
//         data: savedStock,
//       });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({
//       success: false,
//       message: "Something went wrong",
//     });
//   }
// };

/***************************************************************************************************************/
//get all stocks
exports.getallstocks = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ categoryName: regex }, { subCategoryName: regex }],
      };
    }
    // condition.departmentName = { $ne: "superadmin" };
    console.log(condition);
    const stock = await Stock.find(condition).sort({ logCreatedDate: -1 });
    return res.status(200).json({
      success: true,
      message: "Stock details has been retrieved",
      stock: stock,
    });
  } catch (err) {
    console.log(err);
    return res
      .status(400)
      .json({ success: false, message: "Something went wrong" });
  }
};

// get Stock by id
exports.getStockById = async function (req, res) {
  try {
    const stockResult = await Stock.findOne(
      { _id: req.body.id },
      { adminId: 0, adminName: 0, logCreatedDate: 0, logModifiedDate: 0 }
    );
    if (stockResult) {
      res.status(200).json({
        success: true,
        message: "Successful",
        stockResult,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    res.status(400).json({ success: false, message: "Somthing went wrong" });
  }
};

//delete stock
exports.deleteStock = async function (req, res) {
  try {
    const stockDeleted = await Stock.findByIdAndDelete({
      _id: req.params.id,
    });
    if (stockDeleted) {
      res.status(200).json({
        success: true,
        message: "Successfully deleted",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    res.status(400).json({ success: false, message: "Somthing went wrong" });
  }
};

exports.editStockById = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const foodproduct = await foodproductModel.findOne({
      _id: req.body.subCategoryId,
    });

    const updateStock = await Stock.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          purchaseDate: req.body.purchaseDate,
          categoryId: foodproduct.categoryId,
          description: foodproduct.description,
          subCategoryId: foodproduct._id,
          subCategory: foodproduct.name,
          image: foodproduct.image,
          quantity: req.body.quantity,
          tax: req.body.tax,
          purchaseAmount: req.body.purchaseAmount,
          price: req.body.price,
          totalPrice: req.body.totalPrice,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );
    if (updateStock) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

//
//get all Stock by categories by id
exports.getStocksByCatogoryId = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ subCategoryName: regex }, { categoryName: regex }],
      };
    }

    console.log(condition);

    const categoryId = req.body.categoryId;

    if (!categoryId) {
      return res
        .status(400)
        .json({ success: false, message: "categoryId is required" });
    }

    // const searchQuery = req.query.searchQuery || ""; // Default empty string if not provided
    // const searchRegex = new RegExp(searchQuery, "i");

    // const stockResult = await Stock.find({
    //   categoryId: categoryId,
    //   $or: [{ subCategoryName: searchRegex }, { categoryName: searchRegex }],
    //   quantity: { $ne: "0" }, // Filter out where quantity is "0"
    // }).sort({ logCreatedDate: -1 });

    // Apply the categoryId filter and other conditions
    condition.categoryId = categoryId;
    condition.quantity = { $ne: "0" }; // Filter out where quantity is "0"

    const stockResult = await Stock.find(condition).sort({
      logCreatedDate: -1,
    });

    if (!stockResult) {
      return res
        .status(404)
        .json({ success: false, message: "No stocks found" });
    }

    // Remove duplicates based on subCategoryId
    const uniqueStocks = [];
    const seenSubCategoryIds = new Set();

    stockResult.forEach((stock) => {
      const subCategoryIdString = JSON.stringify(stock.subCategoryId);
      if (!seenSubCategoryIds.has(subCategoryIdString)) {
        seenSubCategoryIds.add(subCategoryIdString);

        uniqueStocks.push(stock);
      }
    });

    res.status(200).json({
      success: true,
      message: "Successful",
      stockResult: uniqueStocks,
    });

    /**************************************************************8 */
    // if (!stockResult || stockResult.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ success: false, message: "No stocks found" });
    // }

    // res.status(200).json({
    //   success: true,
    //   message: "Successful",
    //   stockResult: stockResult, // Return all matching documents
    // });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

// exports.getStocksByCatogoryId = async function (req, res) {
//   try {
//     let condition = {};
//     let regex = new RegExp(req.query.searchQuery, "i");
//     if (req.query.searchQuery !== "") {
//       condition = {
//         $or: [{ subCategoryName: regex }, { categoryName: regex }],
//       };
//     }

//     const categoryId = req.body.categoryId;

//     if (!categoryId) {
//       return res
//         .status(400)
//         .json({ success: false, message: "categoryId is required" });
//     }

//     // Apply the categoryId filter and other conditions
//     condition.categoryId = categoryId;
//     condition.quantity = { $ne: "0" }; // Filter out where quantity is "0"

//     const stockResult = await Stock.find(condition).sort({
//       logCreatedDate: -1,
//     });

//     if (!stockResult || stockResult.length === 0) {
//       return res
//         .status(404)
//         .json({ success: false, message: "No stocks found" });
//     }

//     // Remove duplicates based on subCategoryId and add the distinct quantity
//     const uniqueStocks = [];
//     const seenSubCategoryIds = new Set();

//     for (let stock of stockResult) {
//       const subCategoryIdString = JSON.stringify(stock.subCategoryId);

//       if (!seenSubCategoryIds.has(subCategoryIdString)) {
//         seenSubCategoryIds.add(subCategoryIdString);

//         // Calculate the total quantity for the specific subcategory
//         const subCategoryQuantity = await Stock.aggregate([
//           { $match: { subCategoryId: stock.subCategoryId } },
//           {
//             $group: {
//               _id: "$subCategoryId",
//               totalQuantity: { $sum: "$quantity" },
//             },
//           },
//         ]);

//         // Add the calculated quantity to each stock item
//         stock._doc.distinctQuantity = subCategoryQuantity[0]?.totalQuantity || 0;

//         uniqueStocks.push(stock);
//       }
//     }

//     res.status(200).json({
//       success: true,
//       message: "Successful",
//       stockResult: uniqueStocks,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ success: false, message: "Something went wrong" });
//   }
// };

//checking  date 12-08-2024
// exports.getStocksByCatogoryId = async function (req, res) {
//   try {
//     let condition = {};
//     let regex = new RegExp(req.query.searchQuery, "i");
//     if (req.query.searchQuery !== "") {
//       condition = {
//         $or: [{ subCategoryName: regex }, { categoryName: regex }],
//       };
//     }

//     console.log(condition);

//     // const categoryId = req.body.categoryId;
//     const categoryId = new mongoose.Types.ObjectId(req.body.categoryId);

//     if (!categoryId) {
//       return res
//         .status(400)
//         .json({ success: false, message: "categoryId is required" });
//     }

//     condition.categoryId = categoryId;
//     condition.quantity = { $ne: "0" }; // Filter out where quantity is "0"

//     const stockResult = await Stock.aggregate([
//       {
//         $lookup: {
//           from: "foodproducts",
//           localField: "subCategoryId",
//           foreignField: "_id",
//           as: "foodproduct",
//         },
//       },
//       { $unwind: { path: "$foodproduct", preserveNullAndEmptyArrays: true } },
//       {
//         $project: {
//           purchaseDate: 1,
//           categoryId: 1,
//           categoryName: 1,
//           subCategoryId: 1,
//           subCategoryName: 1,
//           image: 1,
//           quantity: 1,
//           tax: 1,
//           purchaseAmount: 1,
//           price: 1,
//           totalPrice: 1,
//           adminId: 1,
//           status: 1,
//           adminName: 1,
//           adminId: 1,
//           logCreatedDate: 1,
//           logModifiedDate: 1,
//           foodproductquantity: "$foodproduct.quantity",
//           foodproductName: "$foodproduct.name",
//           foodproductImage: "$foodproduct.image",
//         },
//       },
//       {
//         $match: {
//           ...condition,
//         },
//       },
//       {
//         $sort: {
//           logCreatedDate: -1,
//         },
//       },
//     ]);
//     return res.status(200).json({
//       success: true,
//       message: "Data retrived successfully",
//       stockResult,
//     });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ success: false, message: "Something went wrong" });
//   }
// };

/***********************************************************************************************************/
// check Stock Quantity
exports.checkStockQuantity = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const stockResult = await Stock.findById(req.params.id, {
      adminId: 0,
      adminName: 0,
      logCreatedDate: 0,
      logModifiedDate: 0,
      __v: 0,
    }).sort({ logModifiedDate: -1 });

    const stockQuantity = parseFloat(stockResult.quantity);
    const requestedQuantity = parseFloat(req.body.quantity);

    if (!isNaN(stockQuantity) && !isNaN(requestedQuantity)) {
      if (stockQuantity >= requestedQuantity) {
        res.status(200).json({
          success: true,
          message: "Successful",
          quantity: stockQuantity,
        });
      } else {
        res.status(400).json({
          success: false,
          message: "Currently out of stock",
          quantity: stockQuantity,
        });
      }
    } else {
      res.status(400).json({
        success: false,
        message: "Invalid quantity format",
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
      err: err.message,
    });
  }
};

///
// exports.addStock = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const admin = await Admin.findOne({ _id: req.userId }, { _id: 1, name: 1 });

//     const data = req.body.data;
//     const stock = await Promise.all(
//       data.map(async (stock) => {
//         const subCategory = await foodproductModel.findById(
//           stock.subCategoryId
//         );
//         return {
//           purchaseDate: req.body.purchaseDate,
//           categoryId: subCategory.categoryId,
//           description: subCategory.description,
//           subCategoryId: subCategory._id,
//           subCategory: subCategory.name,
//           image: subCategory.image,
//           quantity: stock.quantity,
//           tax: stock.tax,
//           purchaseAmount: stock.purchaseAmount,
//           price: stock.price,
//           toltalPrice: stock.toltalPrice,
//           //status:
//           adminId: req.userId,
//           adminName: admin.name,
//           logCreatedDate: logDate,
//           logModifiedDate: logDate,
//         };
//       })
//     );
//     const savedStock = await Stock.insertMany(stock);
//     const expensesArr = await Promise.all(
//       savedStock.map(async (stock) => {
//         return {
//           date: stock.purchaseDate,
//           expenseCategoryId: stock._id,
//           // category: stock.supplier,
//           // expenseType: "Cafe",
//           name: stock.subCategoryName,
//           description: `quantity:${stock.quantity || 0}, tax:${
//             stock.tax || 0
//           }, purchase amount: ${stock.purchaseAmount || 0}, price: ${
//             stock.price || 0
//           }`,
//           attachment: stock.image,
//           amount: stock.toltalPrice,
//           //status:
//           adminId: req.userId,
//           adminName: admin.name,
//           logCreatedDate: logDate,
//           logModifiedDate: logDate,
//         };
//       })
//     );
//     const savedExpense = await Expense.insertMany(expensesArr);
//     if (savedExpense) {
//       res.status(200).json({
//         success: true,
//         message: "Successfully added",
//       });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({
//       success: false,
//       message: "Something went wrong",
//     });
//   }
// };

/*****************************************************************************************************/
//date 12-08-2024
// if (!stockResult || stockResult.length === 0) {
//   return res
//     .status(404)
//     .json({ success: false, message: "No stocks found" });
// }

// res.status(200).json({
//   success: true,
//   message: "Successful",
//   stockResult: stockResult, // Return all matching documents
// });

//testing 10-08-2024
// exports.addStock = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const admin = await Admin.findOne({ _id: req.userId }, { _id: 1, name: 1 });

//     const subCategory = await foodproductModel.findOne(
//       { _id: req.body.subCategoryId },
//       { name: 1, image: 1, description: 1, categoryName: 1, categoryId: 1 }
//     );

//     // Check if stock for the subCategoryId already exists
//     let existingStock = await Stock.findOne({ subCategoryId: req.body.subCategoryId });

//     if (existingStock) {
//       // Update the existing stock by adding the new quantity and updating other fields
//       existingStock.quantity += req.body.quantity;
//       existingStock.price = req.body.price;
//       existingStock.purchaseAmount = req.body.purchaseAmount;
//       existingStock.purchaseDate = req.body.purchaseDate;
//       existingStock.tax = req.body.tax;
//       existingStock.totalPrice = req.body.totalPrice;
//       existingStock.logModifiedDate = logDate;

//       await existingStock.save();

//       res.status(200).json({
//         success: true,
//         message: "Stock updated successfully",
//       });
//     } else {
//       // Create new stock entry if it doesn't exist
//       const newStock = {
//         categoryId: subCategory.categoryId,
//         description: subCategory.description,
//         subCategoryId: req.body.subCategoryId,
//         subCategoryName: subCategory.name,
//         categoryName: subCategory.categoryName,
//         image: subCategory.image,
//         price: req.body.price,
//         purchaseAmount: req.body.purchaseAmount,
//         purchaseDate: req.body.purchaseDate,
//         quantity: req.body.quantity,
//         tax: req.body.tax,
//         totalPrice: req.body.totalPrice,
//         adminId: req.userId,
//         adminName: admin.name,
//         logCreatedDate: logDate,
//         logModifiedDate: logDate,
//       };

//       await Stock.create(newStock);

//       res.status(200).json({
//         success: true,
//         message: "Stock added successfully",
//       });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({
//       success: false,
//       message: "Something went wrong",
//       error: err.message,
//     });
//   }
// };
