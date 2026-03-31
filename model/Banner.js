const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema(
  {
    desktopImages: [
      {
        type: String,
      },
    ],
    mobileImages: [
      {
        type: String,
      },
    ],
    type: {
      type: String,
    },
    title: {
      type: String,
    },
    description: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Banner", bannerSchema);
