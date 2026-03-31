const mongoose = require("mongoose");

const user = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  orderId: {
    type: String,
  },
  userId: {
    type: String,
  },
  name: {
    type: String,
  },
  phone: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    default: "",
  },
  
  // ✅ NEW: Coupon Codes Array
  couponCodes: [{
    couponCode: {
      type: String,
      unique: true, // Har coupon code unique hoga
      sparse: true
    },
    status: {
      type: String,
      enum: ["Active", "Used", "Expired"],
      default: "Active"
    },
    generatedAt: {
      type: Date,
      default: Date.now
    },
    usedAt: {
      type: Date
    },
    expiryDate: {
      type: Date,
      default: function() {
        // Default 1 year expiry
        const expiry = new Date();
        expiry.setFullYear(expiry.getFullYear() + 1);
        return expiry;
      }
    },
    bookingReference: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking'
    },
    discountAmount: {
      type: Number,
      default: 0
    },
    discountPercentage: {
      type: Number,
      default: 0
    }
  }],

  referralCode: { type: String, unique: true, },  // Add referralCode field
  walletPoints: {
  type: Number,
  default: 0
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

module.exports = mongoose.model("users", user);