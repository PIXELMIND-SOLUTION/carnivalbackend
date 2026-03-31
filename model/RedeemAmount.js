const mongoose = require("mongoose");

const redeemAmountSchema = new mongoose.Schema({
  amount: {
    type: Number,
  },
  redeemablePoints: {
    type: Number,
  },
  pointsToRupees: {
    type: Number,
  },
  rupeeValue: {
    type: Number,
  },
  status: {
    type: String,
    enum: ["active", "inactive", "expired"],
    default: "active"
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Pre-save middleware to update updatedAt
redeemAmountSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate conversion rate virtual property
redeemAmountSchema.virtual('conversionRate').get(function() {
  return `${this.pointsToRupees} points = ₹${this.rupeeValue}`;
});

// Ensure virtuals are included in JSON
redeemAmountSchema.set('toJSON', { virtuals: true });
redeemAmountSchema.set('toObject', { virtuals: true });

// Index for faster queries
redeemAmountSchema.index({ amount: 1 });
redeemAmountSchema.index({ status: 1 });
redeemAmountSchema.index({ amount: 1, status: 1 });

const RedeemAmount = mongoose.model("RedeemAmount", redeemAmountSchema);

module.exports = RedeemAmount;