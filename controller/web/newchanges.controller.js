// importing models
const productModel = require("../../model/product");
const categoryModel = require("../../model/category");

//addon products
exports.getaddonsproductsforweb = async function (req, res) {
  try {
    const products = await categoryModel.aggregate([
      {
        $match: {
          name: { $not: new RegExp("^(cake|cakes)$", "i") }, // Exclude categories named "cake" or "cakes"
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "categoryId",
          as: "products",
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          products: "$products",
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Data retrieved successfully",
      products,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      message: "Something went wrong",
    });
  }
};

/*
 const products = await productModel.aggregate([
      {
        $lookup: {
          from: "categorys",
          localField: "categoryId",
          foreignField: "_id",
          as: "categorys",
        },
      },
    
      {
        $match: {
          "categorys.name": { $not: new RegExp("^(cake|cakes)$", "i") }, // Exclude categories named "cake" or "cakes"
        },
      },
      {
        $project: {
          _id: 1,
          occasionId: 1,
          name: 1,
          type: 1,
          price: 1,
          image: 1,
          logCreatedDate: 1,
          categoryName: "$categorys.name",
        },
      },
      { $sort: { logCreatedDate: -1 } },
    ]);
*/
