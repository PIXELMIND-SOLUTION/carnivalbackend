// importing models
const Order = require("../../model/order");
const Admin = require("../../model/admin");
const Booking = require("../../model/booking");
const Coupon = require("../../model/coupon");
const Stock = require("../../model/stock");
const OrderedProducts = require("../../model/orderedProducts");
const staffModel = require("../../model/staff");
const { DateTime } = require("luxon");

// add order
exports.addOrder = async function (req, res) {
  try {
    console.log("req.body", req.body);

    const booking = await Booking.findOne({ _id: req.body.bookingId });
    console.log("booking", booking);

    const admin = await Admin.findOne({ _id: req.userId });

    // if staff adds pos
    const staff = await staffModel.findOne({ _id: req.userId }, { name: 1 });

    // Console log the staffId and staffName
    console.log("Staff ID------------------:", req.userId);
    console.log(
      "Staff Name------------------:",
      staff ? staff.name : "Staff name not found"
    );

    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const products = req.body.products;
    let bookingId;
    let customerName;
    let customerPhone;

    if (req.body.bookingId) {
      bookingId = booking._id;
      customerName = booking.userName;
      customerPhone = booking.userPhone;
    }

    if (products.length > 0) {
      let canProceed = true;
      const productsData = await Promise.all(
        products.map(async function (item) {
          const stock = await Stock.findById(item.productId);
          const stockQty = parseFloat(stock.finalQuantity);
          const itemQty = parseFloat(item.quantity);
          
          if (!isNaN(stockQty) && !isNaN(itemQty)) {
            if (stockQty >= itemQty) {
              const updatedQuantity = (stockQty - itemQty).toFixed();

              // IMPORTANT FIX: Use tax from frontend request
              let productsobj = {
                date: logDate.slice(0, 10),
                time,
                stockId: stock._id,
                stockName: stock.subCategoryName,
                stockImage: stock.image,
                quantity: item.quantity,
                amount: stock.price,
                tax: item.tax || "0", // FIXED: Use tax from frontend, not from stock
                adminId: admin ? req.userId : null,
                adminName: admin ? admin.name : "",
                totalprice: item.totalprice,
                staffId: staff ? req.userId : null,
                staffName: staff ? staff.name : "",
                logCreatedDate: logDate,
                logModifiedDate: logDate,
              };

              // Update stock quantity
              const updateStock = await Stock.updateMany(
                { subCategoryId: stock.subCategoryId },
                {
                  $set: {
                    finalQuantity: updatedQuantity,
                    logModifiedDate: logDate,
                    status: updatedQuantity > 0,
                  },
                },
                { new: true }
              );

              return productsobj;
            } else {
              canProceed = false;
              return {
                message: "Currently out of stock",
                quantity: stockQty,
              };
            }
          } else {
            return res.status(400).json({
              success: false,
              message: "Inadequate quantity",
            });
          }
        })
      );

      if (!canProceed) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock for one or more products",
        });
      }

      // Check if order exists by orderNo
      let existingOrder = await Order.findOne({ orderNo: booking.orderId });

      if (!existingOrder) {
        // Create new Order if it doesn't exist
        existingOrder = new Order({
          date: logDate.slice(0, 10),
          time,
          orderNo: booking.orderId,
          theatreName: booking.theatreName,
          occasionName: booking.occasionName,
          bookingId: bookingId,
          customerName: customerName,
          customerPhone: customerPhone,
          subAmount: req.body.subAmount,
          totalPrice: req.body.totalPrice, // Make sure field name matches schema
          couponAmount: req.body.couponAmount,
          onlinePrice: req.body.onlinePrice,
          cashPrice: req.body.cashPrice,
          moneyType: req.body.moneyType,
          tax: req.body.tax, // Use tax from request
          adminId: admin ? req.userId : null,
          adminName: admin ? admin.name : "",
          staffId: staff ? req.userId : null,
          staffName: staff ? staff.name : "",
          logCreatedDate: logDate,
          logModifiedDate: logDate,
        });
      } else {
        // Update existing Order with new amounts
        existingOrder.subAmount = (
          parseFloat(existingOrder.subAmount) + parseFloat(req.body.subAmount)
        ).toFixed(2);
        existingOrder.totalPrice = (
          parseFloat(existingOrder.totalPrice) +
          parseFloat(req.body.totalPrice)
        ).toFixed(2);
        
        if (req.body.cashPrice !== undefined) {
          existingOrder.cashPrice = req.body.cashPrice;
        }
        if (req.body.moneyType !== undefined) {
          existingOrder.moneyType = req.body.moneyType;
        }
        if (req.body.tax !== undefined) {
          existingOrder.tax = parseFloat(req.body.tax).toFixed(2);
        }
        existingOrder.logModifiedDate = logDate;
      }

      // Add new products to existing or new Order
      const productsArray = productsData.map((obj) => {
        const newObj = { ...obj, orderId: existingOrder._id };
        return newObj;
      });

      const orderedProducts = await OrderedProducts.insertMany(productsArray);

      existingOrder.products.push(...orderedProducts);

      const savedOrder = await existingOrder.save();

      res.status(200).json({
        success: true,
        message: "Order updated successfully",
        _id: savedOrder._id,
        order: savedOrder,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Please select the stock",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// get all orders
exports.getAllorders = async function (req, res) {
  try {
    let condition = {};

    const { fromDate, toDate } = req.body;
    var dates = req.body.logCreatedDate;

    // Utility function to validate date format (YYYY-MM-DD)
    function isValidDate(dateString) {
      const regex = /^\d{4}-\d{2}-\d{2}$/;
      return regex.test(dateString);
    }

    // Ensure dates are valid and properly formatted
    if (Array.isArray(dates) && dates.length > 0) {
      if (dates.length > 1 && isValidDate(dates[0]) && isValidDate(dates[1])) {
        condition.logCreatedDate = {
          $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
          $lte: new Date(dates[1] + "T23:59:59.999Z").toISOString(),
        };
      } else if (dates.length === 1 && isValidDate(dates[0])) {
        condition.logCreatedDate = {
          $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
          $lte: new Date(dates[0] + "T23:59:59.999Z").toISOString(),
        };
      }
    }

    if (
      fromDate !== "" &&
      toDate !== "" &&
      isValidDate(fromDate) &&
      isValidDate(toDate)
    ) {
      if (fromDate === toDate) {
        // If fromDate and toDate are the same, filter for a single date
        condition.logCreatedDate = {
          $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
          $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
        };
      } else {
        // If fromDate and toDate are different, filter for a date range
        condition.logCreatedDate = {
          $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
          $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
        };
      }
    }
    // let regex = new RegExp(req.query.searchQuery, "i");
    // if (req.query.searchQuery !== "") {
    //   condition = {
    //     $or: [
    //       { customerName: regex },
    //       { theatreName: regex },
    //       { customerPhone: regex },
    //       { date: regex },
    //       { orderNo: regex },
    //     ],
    //   };
    // }
    // console.log(condition);
    // const orders = await Order.find(condition).sort({
    //   logCreatedDate: -1,
    // });
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery && req.query.searchQuery !== "") {
      condition.$or = [
        { customerName: regex },
        { theatreName: regex },
        { customerPhone: regex },
        { date: regex },
        { orderNo: regex },
      ];
    }

    console.log(condition);

    const orders = await Order.aggregate([
      { $match: condition },
      { $sort: { logCreatedDate: -1 } },
    ]);
    if (orders) {
      res.status(200).json({
        success: true,
        message: "Orders's have been retrived successfully",
        orders: orders,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};




exports.getProductSalesReport = async function (req, res) {
  try {

    const { month, year, startDate, endDate } = req.query;

    let matchStage = { status: "active" };

    if (startDate && endDate) {
      matchStage.logCreatedDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const pipeline = [

      { $match: matchStage },

      // convert fields
      {
        $addFields: {
          orderDate: { $toDate: "$logCreatedDate" },
          qty: { $toDouble: "$quantity" },
          sellingPrice: { $toDouble: "$amount" }
        }
      }

    ];

    // 📅 Month + Year filter
    if (month && year) {
      pipeline.push({
        $match: {
          $expr: {
            $and: [
              { $eq: [{ $month: "$orderDate" }, Number(month)] },
              { $eq: [{ $year: "$orderDate" }, Number(year)] }
            ]
          }
        }
      });
    }

    pipeline.push(

      {
        $group: {
          _id: "$stockId",
          productName: { $first: "$stockName" },
          productImage: { $first: "$stockImage" },
          totalQuantitySold: { $sum: "$qty" },
          totalRevenue: { $sum: { $multiply: ["$qty", "$sellingPrice"] } }
        }
      },

      {
        $lookup: {
          from: "stocks",
          localField: "_id",
          foreignField: "_id",
          as: "stock"
        }
      },

      { $unwind: { path: "$stock", preserveNullAndEmptyArrays: true } },

      {
        $addFields: {
          purchasePrice: "$stock.purchaseAmount",
          totalCost: {
            $multiply: ["$totalQuantitySold", "$stock.purchaseAmount"]
          }
        }
      },

      {
        $addFields: {
          profit: {
            $subtract: ["$totalRevenue", "$totalCost"]
          }
        }
      },

      {
        $project: {
          _id: 0,
          productId: "$_id",
          productName: 1,
          productImage: 1,
          purchasePrice: 1,
          totalQuantitySold: 1,
          totalRevenue: { $round: ["$totalRevenue", 2] },
          totalCost: { $round: ["$totalCost", 2] },
          profit: { $round: ["$profit", 2] }
        }
      },

      { $sort: { totalQuantitySold: -1 } }

    );

    const result = await OrderedProducts.aggregate(pipeline);

    res.status(200).json({
      success: true,
      message: "Product sales report fetched successfully",
      totalProducts: result.length,
      data: result
    });

  } catch (error) {
    console.error("❌ Error generating product report:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};
// order edit
exports.editOrder = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const orderUpdate = await Order.findOneAndUpdate(
      { _id: req.params.id },
      {
        moneyType: req.body.moneyType,
        onlinePrice: req.body.onlinePrice,
        cashPrice: req.body.cashPrice,
        logModifiedDate: logDate,
      }
    );
    if (orderUpdate) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
      });
      return;
    } else {
      res.status(400).json({
        success: false,
        message: "Bad request",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// get Order by id
exports.getOrderById = async function (req, res) {
  try {
    let orderResult = await Order.findOne({ _id: req.body.id }).lean();

    const sum = orderResult.products.reduce((accumulator, currentValue) => {
      return accumulator + currentValue.quantity * currentValue.amount;
    }, 0);
    orderResult.totalAmount = sum;

    const orderedProducts = await OrderedProducts.find({
      orderId: req.body.id,
    });

    if (orderResult) {
      res.status(200).json({
        success: true,
        message: "Successful.",
        orderResult,
        orderedProducts,
        // customerMobile: customer.phone,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request." });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Somthing went wrong." });
  }
};

/************************************************************************************************************/
//1
// exports.addOrder = async function (req, res) {
//   try {
//     console.log("req.body", req.body);

//     // const customer = await Customer.findOne({ _id: req.body.customerId });
//     // console.log("customer", customer);

//     const booking = await Booking.findOne({ _id: req.body.bookingId });
//     console.log("booking", booking);

//     const admin = await Admin.findOne({ _id: req.userId });

//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });
//     const time = istDateTime.toFormat("hh:mm a");

//     const products = req.body.products;
//     let bookingId;
//     let customerName;
//     let customerPhone;

//     if (req.body.bookingId) {
//       const booking = await Booking.findOne({ _id: req.body.bookingId });
//       bookingId = booking._id;
//       customerName = booking.userName;
//       customerPhone = booking.userPhone;
//     }
//     // else {
//     //   customerId = admin._id;
//     //   customerName = "A-" + admin.name; //+ "(Admin)";
//     //   customerPhone = "A-" + admin.phone; //+ "(Admin)";
//     // }
//     // if (req.body.customerId) {
//     if (products.length > 0) {
//       let canProceed = true;
//       const productsData = await Promise.all(
//         products.map(async function (item) {
//           const stock = await Stock.findById(item.productId);
//           const stockQty = parseFloat(stock.quantity);
//           const itemQty = parseFloat(item.quantity);
//           if (!isNaN(stockQty) && !isNaN(itemQty)) {
//             if (stockQty >= itemQty) {
//               const updatedQuantity = (stockQty - itemQty).toFixed();

//               let productsobj = {
//                 date: logDate.slice(0, 10),
//                 time,
//                 stockId: stock._id,
//                 stockName: stock.subCategoryName,
//                 stockImage: stock.image,
//                 quantity: item.quantity,
//                 amount: stock.price,
//                 tax: stock.tax,
//                 adminId: admin._id,
//                 adminName: admin.name,
//                 logCreatedDate: logDate,
//                 logModifiedDate: logDate,
//               };
//               const updateStock = await Stock.findByIdAndUpdate(
//                 item.productId,
//                 {
//                   $set: {
//                     quantity: updatedQuantity,
//                     logModifiedDate: logDate,
//                     status: stockQty - itemQty > 0,
//                   },
//                 },
//                 { new: true }
//               );
//               return productsobj;
//             } else {
//               canProceed = false;
//               return {
//                 message: "Currently out of stock",
//                 quantity: stockQty,
//               };
//             }
//           } else {
//             return res.status(400).json({
//               success: false,
//               message: "Inadequate quantity",
//             });
//           }
//         })
//       );

//       if (!canProceed) {
//         return res.status(400).json({
//           success: false,
//           message: "Insufficient stock for one or more products",
//         });
//       }
//       const orderesObj = new Order({
//         date: logDate.slice(0, 10),
//         time,
//         // orderNo: "B-CF" + cId,
//         orderNo: booking.orderId,
//         theatreName: booking.theatreName,
//         occasionName: booking.occasionName,
//         bookingId: bookingId,
//         customerName: customerName,
//         customerPhone: customerPhone,
//         subAmount: req.body.subAmount,
//         totalAmount: req.body.totalAmount,
//         couponAmount: req.body.couponAmount,
//         onlinePrice: req.body.onlinePrice,
//         cashPrice: req.body.cashPrice,
//         moneyType: req.body.moneyType,
//         gst: req.body.gst,
//         adminId: admin._id,
//         adminName: admin.name,
//         logCreatedDate: logDate,
//         logModifiedDate: logDate,
//       });
//       const savedOrder = await orderesObj.save();
//       // console.log("savedOrder", savedOrder);

//       const keyValues = [
//         { key: "orderId", value: savedOrder._id },
//         { key: "orderNo", value: savedOrder.orderNo },
//       ];
//       const productsArray = productsData.map((obj) => {
//         const newObj = { ...obj };
//         keyValues.forEach(({ key, value }) => (newObj[key] = value));
//         return newObj;
//       });
//       // console.log("productsArray", productsArray);
//       const orderedProducts = await OrderedProducts.insertMany(productsArray);
//       // console.log("orderedProducts", orderedProducts);

//       const updateOrder = await Order.findByIdAndUpdate(
//         savedOrder._id, // Directly use the _id of the order to update
//         {
//           $set: {
//             // invoice: `uploads/invoicePdfs/invoice_${savedOrder._id}.pdf`,
//             products: orderedProducts,
//             logModifiedDate: logDate,
//           },
//         },
//         { new: true }
//       ).populate("products");
//       if (updateOrder) {
//         res.status(200).json({
//           success: true,
//           message: "Order added successfully",
//           _id: savedOrder._id,
//           order: updateOrder,
//         });
//         return;
//       } else {
//         return res.status(400).json({
//           success: false,
//           message: "Bad request",
//         });
//       }
//     } else {
//       return res.status(400).json({
//         success: false,
//         message: "Please select the stock",
//       });
//     }
//   } catch (error) {
//     console.log(error);
//     res.status(400).json({
//       success: false,
//       message: "Something went wrong",
//     });
//   }
// };

//2




// Get order details using bookingId from request body
exports.getOrderByBookingId = async function (req, res) {
  try {
    const bookingId = req.body.id; // ✅ body se bookingId le rahe hain

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Booking ID is required in the request body.",
      });
    }

    // Find the order by bookingId
    let orderResult = await Order.findOne({ bookingId }).lean();

    if (!orderResult) {
      return res.status(404).json({
        success: false,
        message: "No order found with this bookingId.",
      });
    }

    // Calculate totalAmount from products
    const sum = orderResult.products.reduce((acc, item) => {
      return acc + item.quantity * item.amount;
    }, 0);
    orderResult.totalAmount = sum;

    // Find orderedProducts by order _id
    const orderedProducts = await OrderedProducts.find({
      orderId: orderResult._id,
    });

    res.status(200).json({
      success: true,
      message: "Successful.",
      orderResult,
      orderedProducts,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};


