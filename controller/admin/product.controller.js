// importing models
const Product = require("../../model/product");
const categoryModel = require("../../model/category");
const occasionModel = require("../../model/occasion");
const mongoose = require("mongoose");
const { DateTime } = require("luxon");

// add product
// exports.addproduct = async function (req, res) {
//   try {
//     const istDateTime = DateTime.now().setZone("Asia/Kolkata");
//     const logDate = istDateTime.toISO({ includeOffset: true });

//     const category = await categoryModel.findOne(
//       { _id: req.body.categoryId },
//       { name: 1 }
//     );

//     const occasion = await occasionModel.findOne(
//       { _id: req.body.occasionId },
//       { name: 1 }
//     );

//     const occasions = req.body.occasions,

//     console.log("products----------------------------------------:", occasions);

//     const mappedOccasionsPromise = occasions.map(
//       (occasionId) =>
//         new Promise((resolve, reject) => {
//           try {
//             const mappedoccasionId = new ObjectId(occasionId.value);

//             resolve(mappedoccasionId);
//           } catch (error) {
//             reject(error);
//           }
//         })
//     );

//     const mappedOccasions = await Promise.all(mappedOccasionsPromise);

//     console.log("mappedOccasions----------------:", mappedOccasions);

//     const productObj = new Product({
//       name: req.body.name,
//       image: req.file ? req.file.path : "",
//       categoryId: req.body.categoryId,
//       categoryName: category ? category.name : "",
//       occasionId: mappedOccasions,
//       occasions: req.body.occasions,

//       // occasionName: occasion ? occasion.name : "",
//       // occasionId: JSON.parse(req.body.occasionId),
//       // // occasionName: occasionName.json(","),
//       type: req.body.type,
//       price: req.body.price,
//       description: req.body.description,
//       logCreatedDate: logDate,
//       logModifiedDate: logDate,
//     });

//     const saveProduct = await productObj.save();
//     if (saveProduct) {
//       res
//         .status(200)
//         .json({ success: true, message: "Product has been added" });
//     } else {
//       res.status(400).json({ success: false, message: "Bad request" });
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: "Something went wrong" });
//   }
// };

exports.addproduct = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    // Fetch category
    const category = await categoryModel.findOne(
      { _id: req.body.categoryId },
      { name: 1 }
    );

    // Check if the product with the same name already exists
    // const existingProduct = await Product.findOne({ name: req.body.name });

    // const existingProduct = await Product.findOne({
    //   name: { $regex: new RegExp(`^${req.body.name}$`, "i") },
    // });

    // if (existingProduct) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Product already exists with the same name",
    //   });
    // }

    const productObj = new Product({
      name: req.body.name,
      image: req.file ? req.file.path : "",
      categoryId: req.body.categoryId,
      categoryName: category ? category.name : "",
      // occasionId: mappedOccasions,
      // occasions: req.body.occasions,
      occasionId: JSON.parse(req.body.occasionId),
      type: req.body.type,
      price: req.body.price,
      description: req.body.description,
      isLed: req.body.isLed,
      cakeType: req.body.cakeType,
      cakePremiumOrNormal: req.body.cakePremiumOrNormal,
      dropdown: req.body.dropdown,
      increment: req.body.increment,
      itemQuantity: req.body.itemQuantity,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveProduct = await productObj.save();
    if (saveProduct) {
      res
        .status(200)
        .json({ success: true, message: "Product has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.error("Error adding product:", err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
// get all products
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
    const products = await Product.find(condition).sort({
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

// edit product
exports.editproduct = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const category = await categoryModel.findOne(
      { _id: req.body.categoryId },
      { name: 1 }
    );

    // // Check if the product name already exists for another product
    // const existingProduct = await Product.findOne({
    //   name: req.body.name,
    //   //_id: { $ne: new mongoose.Types.ObjectId(req.params.id) }, // Convert to ObjectId
    //   _id: { $ne: req.params.id },
    // });

    // if (existingProduct) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Product already exists with the same name",
    //   });
    // }

    const upProduct = await Product.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          image: req.file ? req.file.path : console.log("No img"),
          categoryId: req.body.categoryId,
          categoryName: category ? category.name : "",
          type: req.body.type,
          price: req.body.price,
          description: req.body.description,
          cakeType: req.body.cakeType,
          cakePremiumOrNormal: req.body.cakePremiumOrNormal,
          dropdown: req.body.dropdown,
          increment: req.body.increment,
          itemQuantity: req.body.itemQuantity,
          logModifiedDate: logDate,
        },
      }
    );
    if (upProduct) {
      res.status(200).json({ success: true, message: "Updated successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete product
exports.deleteproduct = async function (req, res) {
  try {
    const product = await Product.findByIdAndDelete({ _id: req.params.id });

    if (product) {
      res
        .status(200)
        .json({ success: true, message: "Product has been deleted" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get productByid
exports.getProductByid = async function (req, res) {
  try {
    const product = await Product.find(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (product) {
      res.status(200).json({
        success: true,
        message: "Product details has been retrived sucessfully",
        product,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// API FOR PRODUCTGETBYID
exports.getPRODUCTBYID = async function (req, res) {
  try {
    const category = await categoryModel.findOne(
      { _id: req.body.id },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "No data found for the provided ID",
      });
    }

    const categoryId = req.body.id;

    const productArray = await Product.find(
      { categoryId },
      { logCreatedDate: 0, logModifiedDate: 0, __v: 0 }
    );

    res.status(200).json({
      success: true,
      message: "Details have been retrieved successfully",
      category,
      product: productArray,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};



// Get all products with complete details (no filters)
exports.getAllProductsWithDetails = async (req, res) => {
  try {
    const products = await Product.find({})
      .populate("categoryId")        // Optional: populate category
      .populate("createdBy")         // Optional: populate who created the product
      .sort({ logCreatedDate: -1 }); // Latest products first

    return res.status(200).json({
      success: true,
      message: "All products fetched successfully",
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Error fetching all products:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching products",
    });
  }
};

