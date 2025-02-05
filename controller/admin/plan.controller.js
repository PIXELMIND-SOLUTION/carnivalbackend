// importing models
const planModel = require("../../model/plan");
const theatreModel = require("../../model/theatre");
const categoryModel = require("../../model/category");
const ocasionModel = require("../../model/occasion");
const productModel = require("../../model/product");
const { DateTime } = require("luxon");

// add
exports.addplan = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1 }
    );

    const occasion = await ocasionModel.findOne(
      { _id: req.body.occasionId },
      { name: 1 }
    );

    // const category = await categoryModel.findOne(
    //   { _id: req.body.categoryId },
    //   { name: 1 }
    // );

    const product = await productModel.findOne(
      { _id: req.body.productId },
      { name: 1 }
    );
    // const productIds = JSON.parse(req.body.productIds); // Assuming productIds are passed as a JSON array string
    // const products = await productModel.find(
    //   { _id: { $in: productIds } },
    //   { name: 1 }
    // );

    // const productNames = products.map((product) => product.name).join(", ");

    const planObj = new planModel({
      name: req.body.name,
      image: req.file ? req.file.path : "",
      description: req.body.description,
      price: req.body.price,
      offerPrice: req.body.offerPrice,
      //   benfits
      benefits: JSON.parse(req.body.benefits),
      //theatre
      theatreId: req.body.theatreId,
      theatreName: theatre ? theatre.name : "",
      //occasion
      occasionId: req.body.occasionId,
      occassionName: occasion ? occasion.name : "",
      // category
      // categoryId: JSON.parse(req.body.categoryId),
      // categoryName: category ? category.name : "",
      /////////////////
      // productIds: req.body.productIds,
      // productNames: product ? product.name : "",
      // productIds: productIds,
      // productNames: productNames,
      productIds: JSON.parse(req.body.productIds),
      //
      theatrePriceIncluded: req.body.theatrePriceIncluded,
      noOfPersons: req.body.noOfPersons,
      extraPersonPrice: req.body.extraPersonPrice,
      oneandhalfslotPrice: req.body.oneandhalfslotPrice,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const plan = await planObj.save();
    if (plan) {
      res.status(200).json({ success: true, message: "Plan has been added" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all plans
exports.getAllplans = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ name: regex }],
      };
    }
    console.log(condition);
    const plans = await planModel.find(condition).sort({
      logCreatedDate: -1,
    });
    if (plans) {
      res.status(200).json({
        success: true,
        message: "Plan's have been retrived successfully",
        plans: plans,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit plan
exports.editplan = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1 }
    );

    const occasion = await ocasionModel.findOne(
      { _id: req.body.occasionId },
      { name: 1 }
    );

    const product = await productModel.findOne(
      { _id: req.body.productId },
      { name: 1 }
    );

    const plan = await planModel.findByIdAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          name: req.body.name,
          image: req.file ? req.file.path : console.log("No Img"),
          description: req.body.description,
          price: req.body.price,
          offerPrice: req.body.offerPrice,
          //   benfits
          benefits: JSON.parse(req.body.benefits),
          //theatre
          theatreId: req.body.theatreId,
          theatreName: theatre ? theatre.name : "",
          //occasion
          occasionId: req.body.occasionId,
          occassionName: occasion ? occasion.name : "",
          productIds: JSON.parse(req.body.productIds),
          //
          theatrePriceIncluded: req.body.theatrePriceIncluded,
          noOfPersons: req.body.noOfPersons,
          extraPersonPrice: req.body.extraPersonPrice,
          oneandhalfslotPrice: req.body.oneandhalfslotPrice,

          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (plan) {
      res.status(200).json({
        success: true,
        message: "Updated successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete plan
exports.deleteplan = async function (req, res) {
  try {
    const plan = await planModel.findByIdAndDelete({
      _id: req.params.id,
    });
    if (plan) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get planbyid
exports.getplanbyid = async function (req, res) {
  try {
    const plan = await planModel.findOne(
      { _id: req.body.id },
      { __v: 0, logCreatedDate: 0, logModifiedDate: 0 }
    );

    if (plan) {
      res.status(200).json({
        success: true,
        message: "Plan details have been retrived",
        plan,
      });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

////////////////////////////////////////////////////////////////////////
// // Fetch the category information
// const categoryIds = req.body.categoryIds;

// // Parse categoryIds from JSON string to array
// // const categoryIds = JSON.parse(req.body.categoryIds);
// const categories = await categoryModel.find(
//   { _id: { $in: categoryIds } },
//   { name: 1 }
// );

// // Extract category names and join them with commas
// const categoryNames = categories
//   .map((category) => category.name)
//   .join(", ");

// categoryIds: req.body.categoryIds, // Store the array of category IDs
// categoryNames: categoryNames, // Store the concatenated category names
