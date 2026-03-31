const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const booking = new mongoose.Schema({
  orderId: {
    type: String,
  },
  date: {
    type: String,
  },
  time: {
    type: String,
  },
  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
    trim: true,
  },
  theatreName: {
    type: String,
  },
  theatrePrice: {
    type: Number,
  },
  occasionId: {
    type: mongoose.Schema.Types.ObjectId,
    trim: true,
  },
  occasionName: {
    type: String,
  },
  occasionPrice: {
    type: Number,
  },
  // products: [
  //   {
  //     productId: {
  //       type: mongoose.Schema.Types.ObjectId,
  //       ref: "products", // Reference to product model
  //     },
  //     productName: {
  //       type: String,
  //     },
  //     productPrice: {
  //       type: Number,
  //     },
  //     quantity: { type: Number },
  //     productTotalPrice: {
  //       type: Number,
  //     },
  //   },
  // ],
  products: {
    type: Array,
  },
  cakes: {
    type: Array,
  },
  addons: {
    type: Array,
  },

  couponId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  couponCode: {
    type: String,
    trim: true,
  },
  couponAmount: {
    type: Number,
    default: 0,
  },
  planId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  planName: {
    type: String,
  },
  planOfferPrice: {
    type: Number,
  },
  slotId: {
    type: mongoose.Schema.Types.ObjectId,
  },

  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
  },

  noOfPersons: {
    type: Number,
  },
  // prices
  theatrePrice: {
    type: Number,
  },
  extraPersonPrice: {
    type: Number,
    default: 0,
  },
  productPrice: {
    type: Number,
  },
  gst: {
    type: Number,
  },
  subTotal: {
    type: Number,
  },
  totalPrice: {
    type: Number,
  },
  productTotalPrice: {
    type: Number,
  },
  // user details
  userName: {
    type: String,
  },
  userEmail: {
    type: String,
  },
  userPhone: {
    type: String,
  },
  type: {
    type: "String",
    enum: ["combo", "normal", "basic"],
  },
  cancellReason: {
    type: String,
  },
  source: { type: String },
  redeemablePoints: {
    type: Number,
    default: 0
  },
  queries: [
    {
      query: { type: String, },
      createdAt: { type: Date, default: Date.now },
    },
  ],
  status: {
    type: String,
    enum: [
      "pending",
      "completed",
      "booking-confirmed",
      "cancelled",
      "payment-intiated",
    ],
    default: "pending",
  },
  isProcessed: {
    type: Boolean,
    default: false
  },
  //paymnet details
  paymentType: {
    type: String,
    enum: ["partialpayment", "fullpayment", 'online'],
  },
  advancePayment: {
    type: Number,
    default: 0,
  },
  remainingAmount: {
    type: Number,
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  adminName: {
    type: String,
  },
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  staffName: {
    type: String,
  },
  //persons names of the event celebrating
  personName: {
    type: String,
  },
  personsName: {
    type: String,
  },

  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  invoice: {
    type: String,
    default: "",
  },
  //
  decoration: {
    type: String,
    enum: ["Yes", "No"],
    default: "No",
  },
  theatrePriceIncluded: {
    type: String,
  },
  //payments
  transactionId: {
    type: String,
  },
  bookingSource: {
    type: String,
  },
  heardFrom: {
    type: String,
  },
  //"payment-completed"
  transactionStatus: {
    type: String,
    enum: [
      "pending",
      "completed",
      "cancelled",
      "payment-intiated",
      "booking-confirmed",
    ],
    default: "pending",
  },
  extraAddedPersonsForTheatre: {
    type: Number,
    default: 0,
  },
  referralCode: { String },
  //
  flavour: {
    type: String,
  },
  cashType: {
    type: String,
    enum: ["cash", "online"],
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  noteDescription: {
    type: String,
    default: "",
  },
  logCreatedDate: {
    type: String,
    trim: true,
  },
  logModifiedDate: {
    type: String,
    trim: true,
  },
  expiryDateTime: {
    type: String,
  },
  extraAddedPersons: {
    type: Number,
    default: 0,
  },

  offeredDiscount: {
    type: Number,
    default: 0,
  },

  afterBookingDiscount: {
    type: Number,
    default: 0
  },

  showGst: {
    type: Boolean,
    default: true
  },

  gstPercentage: {
    type: Number,
    default: 18
  },

  gstAmount: {
    type: Number,
    default: 0
  },

  cgstAmount: {
    type: Number,
    default: 0
  },

  sgstAmount: {
    type: Number,
    default: 0
  },


  // Add this field to your Booking schema
  customCakeImages: [
    {
      image: { type: String },
      filename: { type: String },
      originalName: { type: String },
      size: { type: Number },
      uploadedAt: { type: String }
    }
  ],

  referredCode: { type: String }, // NEW FIELD: Changed from referralCode to referredCode
  referredBy: { type: Schema.Types.ObjectId, ref: 'users' }, // NEW FIELD: Reference to user who re
  extraPersonPrice: { type: Number, default: 399 }, // Default value
  totalExtraPersonPrice: { type: Number, default: 0 }, // Default value
  noOfExtraPerson: { type: Number, default: 0 }, // Default value
  walletRedemption: {
    coinsRedeemed: {
      type: Number,
      default: 0
    },
    amountRedeemed: {
      type: Number,
      default: 0
    },
    redeemedAt: {
      type: Date,
      default: null
    }
    // ❌ NO transactionId field
  },
  create_type: {
    type: String,
    enum: ["web", "admin"],
  }
});

module.exports = mongoose.model("bookings", booking);

// userAge: {
//   type: Number,
//   default: 0,
// },
// userNameforCake: {
//   type: String,
//   default: "",
// },
// addOnPersonsPrice: {
//   type: Number,
//   default: 0,
// },
