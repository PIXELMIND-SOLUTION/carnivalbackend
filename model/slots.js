const mongoose = require("mongoose");
const { defaultArgs } = require("puppeteer");
const slot = new mongoose.Schema({
  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  theatreName: {
    type: String,
    trim: true,
  },

  timings: {
    type: Array,
    trim: true,
  },
  strike: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  logCreatedDate: {
    type: String,
    trim: true,
  },
  logModifiedDate: {
    type: String,
    trim: true,
  },
});
module.exports = mongoose.model("slots", slot);

//   status: {
//     type: String,
//     enum: ["active", "inactive"],
//     default: "active",
//   },
// date: {
//   type: String,
//   trim: true,
//   default: "",
// },

// timings: {
//   type: [
//     {
//       fromTime: { type: Date, required: true },
//       toTime: { type: Date, required: true },
//       objectId: {
//         type: mongoose.Schema.Types.ObjectId,
//         default: () => new mongoose.Types.ObjectId(),
//       },
//     },
//   ],
//   default: [],
// },
